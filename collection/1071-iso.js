window.pixelBatch("1071-iso",[
function(){
const monitor_iso = (() => {
  // パソコンモニター　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#231f30", B: "#39364d", S: "#635e79", A: "#919aba",
    C: "#dbf1ff", W: "#fffef9", X: "#24cab9", z: "#92ffdc", a: "#14215e",
    b: "#1543a8", c: "#1a6edf", d: "#359af5", n: "#5cc8ff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const power=t>=13&&t<54;
    // 台座と銀の支柱
    block("A","B","S",38,43,10,24,3,"B");
    block("C","S","A",38,43,9,23,1);
    line("W",1,16,54,38,43,46,47);
    block("B","A","S",32,29,7,10,17,"B");
    panel("A",29,43,10,9);
    panel("C",23,43,5,8,.5);
    rect("W",24,44,1,6);
    line("B",1,30,53,39,48);
    // ごく薄い黒枠。上角を削りガラスを一段沈める。
    poly("D",2,27,53,2,56,2,61,5,61,33,10,59,7,59,2,56);
    poly("S",2,27,53,2,56,2,60,4,8,30);
    line("A",1,5,27,50,5);
    panel("B",2,27,6,27,.5);
    rect("S",3,29,2,21);
    panel("B",8,30,53,29);
    panel("D",9,30.5,51,28);
    panel("a",11,32,47,22);
    for(let u=0;u<45;u++){
      for(let v=0;v<20;v++){
        const r=u+v*1.2;
        let c=r<13?"n":r<21||r>=23&&r<25?"d":r<39||r>44&&r<47?"c":r<61?"b":"a";
        if((u===1&&v>0&&v<6)||u===2&&v===1)c="W";
        const l=u+Math.round(v*.65)-2*(t-4)+2;
        if(t>=4&&t<35&&l>=0&&l<3)c=l===2?"C":"W";
        dot(c,12+u,32+v+Math.round(-u/2));
      }
    }
    panel("S",11,54,47,1);
    if(power){panel("X",52,36,4,1);dot("z",53,36);}
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/60);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return monitor_iso;
},
function(){
const keyboard_iso = (() => {
  // キーボード　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 8, oy = 18;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#433f68", S: "#716b92", A: "#979dba",
    C: "#d2dbef", W: "#fffef9", G: "#ffbf2f", X: "#3bd7bf", a: "#232039"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    block("B","B","a",44,5,20,42,6,"S");
    block("D","D","B",44,4,20,42,3,"S");
    line("B",1,4,26,44,6,60,14);
    line("K",1,22,38,63,17.5);
    const taps=[[2,6],[16,12],[12,17],[25,22],[18,29],[29,36],[9,43]];
    // 各列の手前側にキーの厚みを残し、押し込むと溝に沈む。
    let id=0;
    function row(j,keys,start){
      let u=start;
      for(const w of keys){
        const down=taps.some(([n,f])=>n===id&&t>=f&&t<f+3);
        const d=3+j*4,x=2+u+d,y=25+(d-u)/2;
        const h=down?0:2;
        const c=down?"S":"W",edge=down?"B":"S";
        const yy=y-h;
        poly("K",x,y,x+w,y-w/2,x+w+4,y-w/2+2,x+4,y+2);
        panel("B",x+3,yy+1,w-1,1+h);
        panel(edge,x,yy,4,1+h,.5);
        poly(c,x,yy,x+w-2,yy-w/2+1,x+w+1,yy-w/2+2,x+2,yy+1);
        line(down?"B":"A",1,x+3,yy+1.5,x+w+1,yy-w/2+2.5);
        u+=w;
        id++;
      }
    }
    row(0,Array(9).fill(4),3);
    row(1,[6,...Array(8).fill(4)],2);
    row(2,[6,...Array(7).fill(4),6],1);
    row(3,[6,4,18,4,4,4],1);
    line("X",1,38,7,40,6);
    line("G",1,41,6,43,5);
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/60);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return keyboard_iso;
},
function(){
const handheld_iso = (() => {
  // 携帯ゲーム機　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 16;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#211f33", B: "#494b60", S: "#6888b9", C: "#dbf1ff",
    W: "#fffef9", M: "#7e1933", R: "#f43c49", P: "#ff8980", H: "#733828",
    G: "#ffbf2f", Y: "#fff28a", Q: "#0b4050", Z: "#027b83", X: "#08c5b3",
    z: "#70ebc6", a: "#183783", b: "#1957b7", c: "#128fea", d: "#48d4fc",
    n: "#9afaff"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const r=Math.round(2*pulse(t,4,6,10,13)),g=Math.round(2*pulse(t,16,18,21,24));
    block("B","D","D",11,12,5,8,6);
    block("B","D","D",37,-1,5,10,5);
    // 丸みを帯びた青緑のケース
    const shell=[2,23,5,18,33,4,41,3,47,5,60,12,62,16,61,20,57,24,28,39,20,40,14,38,4,32,2,29];
    for(let h=10;h>=0;h--)poly(h>7?"Q":h>4?"Z":h===4?"Q":h>1?"Z":"X",...shell.map((p,i)=>i%2?p+h:p));
    line("X",2,3,32,6,36,15,41,21,43);
    line("z",1,3,24,6,19,34,5,40,4,45,5);
    line("W",1,6,20,15,15);
    line("z",1,15,38,20,39,27,38,54,24);
    function face(c,u,v,w,h){
      const x=3+u+v,y=22+(v-u)/2;
      poly(c,x,y,x+w,y-w/2,x+w+h,y+(h-w)/2,x+h,y+h/2);
    }
    face("Q",10,4,21,18);
    face("D",10,4,21,17);
    face("a",11,5,19,15);
    // 液晶の上面。横切る反射は画面の枠内に収める。
    for(let u=0;u<18;u++)for(let v=0;v<14;v++){
      const x=20+u+v,y=19+(v-u)/2,k=u+.65*v;
      let c=k<6?"d":k<12||k>18&&k<21?"c":"b";
      const l=u+Math.round(v/2)-1.55*(t-24);
      if(t>=23&&t<=40&&l>=0&&l<3)c=l>2?"C":"W";
      rect(c,x,y,2,1);
    }
    line("S",1,34,27,52,18);
    // 十字キー
    for(let h=2;h>=0;h--){
      const c=h?"D":"B",x=15,y=25+h;
      line(c,3,x-5,y-2.5,x+5,y+2.5);
      line(c,3,x-5,y+2.5,x+5,y-2.5);
    }
    line("S",1,10,27,19,22.5);
    line("S",1,10,22,13,23);
    oval("D",15,25,1.6,1.1);
    for(const [x,y,k,c,s,l] of [[53,17,g,"G","H","Y"],[51,10,r,"R","M","P"]]){
      oval("Q",x,y+2,4.05,2.7);
      disk(c,s,x,y-1+k,3.45,2.45,3-k);
      arc(l,1,x,y-1+k,3,2,3.2,5.6);
      rect("W",x-2,y-2+k,2,1);
    }
    panel("Q",23,34,5,2);
    panel("Q",51,24,5,2);
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/60);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return handheld_iso;
},
function(){
const usbdrive_iso = (() => {
  // USBメモリ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 14;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", U: "#4db349", L: "#adec55", a: "#183783",
    b: "#1957b7", c: "#128fea", d: "#48d4fc", n: "#9afaff"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const slide=Math.round(8*pulse(t,18,29,38,50));
    // 金属端子は収納時にも先端の細い縁が残る。
    const dx=slide,x=48-dx,y=6+dx/2;
    block("C","S","S",x,y,15,20,7,"B");
    poly("A",x+9,y+4.5,x+15,y+7.5,x-5,y+17.5,x-11,y+14.5);
    line("W",1,x-16,y+8,x,y,x+13,y+6.5);
    line("A",1,x+14,y+9,x-2,y+17);
    line("B",1,x+14,y+13,x-2,y+21);
    for(let i=0;i<2;i++){
      block("D","B","S",x-3+6*i,y+4+3*i,3,4,1,"B");
      line("S",1,x-4+6*i,y+5+3*i,x-2+6*i,y+6+3*i);
    }
    // 青いケースの角と側面
    const body=[3,23,32,8.5,53,19,53,21,24,35.5,19,36,3,28,2,26];
    for(let h=11;h>=0;h--)poly(h>9?"a":h>6?"b":h===6?"a":h>1?"b":"c",...body.map((v,i)=>i%2?v+h:v));
    poly("d",3,23,32,9,41,13.5,10,29,3,26);
    line("n",1,3,24,31,10);
    line("W",2,5,24,24,14.5);
    line("d",1,23,34,50,20.5);
    line("c",1,4,29,18,36,23,36,48,23.5);
    line("S",3,27,12,47,22);
    block("C","A","S",32,8,21,5,3,"A");
    line("W",1,28,10,32,8,51,17.5);
    // 貫通したストラップ穴
    block("a","b","b",13,20,12,8,2);
    poly("B",13,21,23,26,17,29,7,24);
    poly("",12,22,21,26.5,17,28.5,8,24);
    line("a",1,8,25,17,29.5);
    block("a","b","b",29,16,7,7,1);
    const lit=!slide&&(t<10||t>50);
    block(lit?"U":"B","a","b",29,17,5,5,1);
    if(lit){
      poly("L",29,17,32,18.5,29,20,26,18.5);
      rect("W",28,18,2,1);
    }
  }
  return function(frame = 0) {
    const t = frame % 64;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/64);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return usbdrive_iso;
},
function(){
const headset_iso = (() => {
  // ヘッドホン　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#201c2b", B: "#39384f", S: "#595e7a", A: "#828eae",
    C: "#bfcfe4"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
  }
  function shade(ramp,u,v,z) {
    const i=Math.floor((.23+.48*z-.29*u-.39*v)*ramp.length);
    return ramp[Math.min(ramp.length-1,Math.max(0,i))];
  }
  function draw(t,a) {
    const fold=pulse(t,5,16,20,34)+.4*pulse(t,34,39,41,49);
    // 奥のイヤーパッドは内側、手前はシェルが見える。
    function ear(cx,cy,side){
      const part=side>0?1:-1;
      const pivot=cy-12;
      function cushion(dx,dy,rx,ry,ramp){
        const x=cx+part*dx,y=cy+dy;
        for(let j=-16;j<=16;j++){
          const shift=(y+j-pivot)*.15*fold*part;
          const v=j/ry;
          for(let i=Math.ceil(shift-rx-2);i<=rx+shift+2;i++){
            const u=(i-shift-j*.07)/rx,p=1-u*u-v*v;
            if(p>=0)dot(shade(ramp,u,v,Math.sqrt(p)),x+i,y+j);
          }
        }
      }
      function pad(){
        cushion(4,1,8.6,15.4,"KDDDBB");
        cushion(5,1,7.5,14.3,"DBBSSAA");
        cushion(7,1,5.7,12.4,"BSSSAAC");
        if(side<0){
          cushion(8,1,4.9,10.4,"DBSA");
          cushion(8,1,3.7,8.9,"KDDB");
        }
      }
      function cup(){
        cushion(-3,-1,8.75,13.7,"KDDDB");
        cushion(-4,-1,7.75,12.5,"DDBBSSA");
        cushion(-6,-2,5.35,9.7,"DBBSS");
        cushion(-7,-6,2.9,4.3,"BSA");
      }
      if(side<0){cup();pad();}
      else{pad();cup();}
    }
    ear(51,33,-1);
    // クッション入りのヘッドバンドと左右の長さ調整部
    line("D",8,52,15,55,24,55,29);
    line("A",3,54,17,55,24);
    curve("D",12,8,43,3,5,45,-7,53,18);
    curve("B",9,7,41,1,4,44,-9,53,16);
    curve("S",5,5,36,4,8,38,-9,51,13);
    curve("A",2,6,29,13,10,30,3,41,6);
    line("C",1,15,16,20,12,25,10);
    line("B",7,7,34,9,45);
    line("A",3,6,34,7,41);
    line("C",1,5,34,6,39);
    ear(15,45,1);
  }
  return function(frame = 0) {
    const t = frame % 54;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/54);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return headset_iso;
},
function(){
const pen_iso = (() => {
  // ボールペン　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 16;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", a: "#183783", b: "#1957b7", c: "#128fea",
    d: "#48d4fc", n: "#9afaff"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function shade(ramp,u,v,z) {
    const i=Math.floor((.23+.48*z-.29*u-.39*v)*ramp.length);
    return ramp[Math.min(ramp.length-1,Math.max(0,i))];
  }
  function tube(ramp,...p) {
    const surface=new Map();
    for(let n=3;n<p.length;n+=3){
      const x=p[n-3],y=p[n-2],r=p[n-1];
      const dx=p[n]-x,dy=p[n+1]-y,dr=p[n+2]-r;
      const steps=1+Math.ceil(1.5*Math.hypot(dx,dy));
      for(let i=0;i<=steps;i++){
        const f=i/steps,a=x+dx*f,b=y+dy*f,s=r+dr*f+.19;
        for(let j=Math.ceil(b-s);j<=b+s;j++) for(let k=Math.ceil(a-s);k<=a+s;k++){
          const u=(k-a)/s,v=(j-b)/s,d=1-u*u-v*v;
          if(d<0) continue;
          const key=k+j*size;
          if(surface.has(key)&&surface.get(key)>=d) continue;
          surface.set(key,d);
          dot(shade(ramp,u,v,Math.sqrt(d)),k,j);
        }
      }
    }
  }
  function draw(t,a) {
    const f=pulse(t,4,7,9,14)+pulse(t,33,36,38,43),out=t>=7&&t<36;
    const d=Math.round(3*f),h=Math.round(1.5*f);
    // 後端のノックと、口金の内側を滑る芯
    tube("DBSACW",5+d,13.5+h,3.65,14+d,18+h,3.65);
    line("W",1,4+d,11+h,10+d,14+h);
    if(out){
      line("D",3,55,39,62,42);
      line("S",1,56,38,61,41);
      dot("K",63,43);
    }
    tube("abcdn",14,18,6.05,21,21,6.55,45,33,6.55);
    oval("a",44,33,6.1,6.55,-.41);
    line("a",2,12,23,40,37);
    line("d",2,12,14,40,28);
    line("n",1,11,13,39,27);
    line("C",1,15,15,23,19);
    arc("a",2,17,19.5,5.2,6.3,1.68,4.63,-.35);
    arc("A",2,18,20,5.1,6.24,1.67,4.68,-.35);
    arc("W",1,18,20,5.2,6.3,3.38,4.59,-.35);
    // グリップの帯と金属の円錐
    tube("aabbcd",40,30,6.65,46,33,6.6);
    arc("a",2,43,31,4.8,6.3,1.03,4.91,-.45);
    arc("c",1,44,31,4.7,6.5,1.95,4.5,-.45);
    oval("a",47,34,4.85,6.55,-.45);
    tube("BSSACW",48,35,5.7,58,40,1.95);
    line("S",1,47,40,56,42);
    line("W",1,49,32,56,38);
    line("B",1,57,41,58,39);
    dot("a",44,39);
    // 銀のクリップを本体に重ねる
    line("a",5,16,12,20,10,36,18);
    line("B",5,16,11,21,9,36,17);
    line("A",3,16,10,21,8,36,16);
    line("W",1,17,9,21,7,34,13.5);
    oval("C",36,16,1.5,1.42);
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/60);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return pen_iso;
},
function(){
const eraser_iso = (() => {
  // 消しゴム　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", a: "#183783", b: "#1957b7", c: "#128fea",
    d: "#48d4fc", n: "#9afaff"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const f=pulse(t,3,7,8,13)+pulse(t,14,18,19,24);
    const x=Math.round(4*f),y=-Math.round(2*f);
    function shape(c,...p){poly(c,...p.map((v,i)=>v+(i%2?y:x)));}
    function edge(c,w,...p){line(c,w,...p.map((v,i)=>v+(i%2?y:x)));}
    // 消しゴム本体の底と白い端
    shape("S",3,23,39,5,46,6,56,11,59,16,59,31,56,36,21,54,17,54,3,48,2,44,2,26);
    shape("A",4,22,40,5,47,7,56,12,59,15,59,29,55,34,20,52,17,53,3,46,2,41,2,25);
    shape("C",3,23,41,5,49,8,56,12,58,16,58,27,55,32,21,49,17,50,4,44,3,40);
    shape("W",3,23,39,5,45,6,55,11,57,15,55,19,19,37,3,29);
    edge("W",2,4,29,4,41,8,44);
    edge("A",1,55,20,57,18,57,27);
    edge("C",2,45,23,55,18);
    // 中央を巻く厚手の青いスリーブ
    block("c","a","b",34+x,7+y,18,26,21,"a");
    shape("d",8,20,34,7,42,11,16,24);
    shape("c",16,24,42,11,52,16,26,29);
    shape("b",26,29,52,16,52,36,26,49);
    shape("c",27,30,51,18,51,27,27,39);
    edge("a",1,26,29,52,16);
    edge("d",1,26,30,52,17);
    edge("n",2,10,20,34,8);
    edge("W",1,11,20,23,14);
    edge("b",1,9,21,9,40,25,48);
    edge("a",1,26,50,52,37);
  }
  return function(frame = 0) {
    const t = frame % 42;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/42);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return eraser_iso;
},
function(){
const ruler_iso = (() => {
  // 定規　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 16;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#78311a", J: "#b44b15", O: "#db7510",
    T: "#ef9516", G: "#ffbd19", Y: "#ffeb67", I: "#fff0a1", F: "#fff8cd"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function draw(t,a) {
    const s=.088*Math.sin(a);
    function points(...p){return p.map((v,i)=>i%2?v+(p[i-1]-32)*s:v);}
    function face(c,...p){poly(c,...points(...p));}
    function edge(c,w,...p){line(c,w,...points(...p));}
    // 透明感のある黄の成形縁
    face("H",2,30,49,6.5,62,13,62,18,15,41.5,2,35);
    face("J",2,30,49,6.5,62,13,62,17,15,40.5,2,34);
    face("O",15,36.5,62,13,62,16,15,39.5);
    face("Y",2,30,49,6.5,62,13,15,36.5);
    face("I",2,30,49,6.5,55,9.5,8,33);
    edge("F",1,3,30,49,7);
    face("G",11,34.5,58,11,62,13,15,36.5);
    edge("T",1,15,37,61,14);
    edge("J",1,15,37,15,40);
    for(let i=0;i<11;i++){
      const x=10+i*3.8,y=26.5-i*1.9,l=i%3===0?5:2;
      edge(i%3===0?"H":"O",1,x,y,x+l,y+l/2);
    }
    // 持ち上がる端の丸穴と、縁に沿う細い反射
    const y=30-19*s;
    oval("J",13,y,4.2,2.8,s);
    oval("O",13,y,3.3,2.1,s);
    oval("",13,y+.6,3.1,1.62,s);
    edge("F",1,19,32,58,12.5);
    if(t<=28){
      const k=8+1.5*t;
      for(let x=19;x<=58;x++)if(Math.abs(x-k)<3){
        const cy=32-(x-19)/2+s*(x-32);
        rect("W",x,cy-1,1,3);
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/60);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return ruler_iso;
},
function(){
const tape_iso = (() => {
  // 粘着テープ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2c1f2e", B: "#756071", S: "#958697", A: "#acacbd", C: "#dddfe7",
    W: "#fffefd", H: "#673322", J: "#98602a", O: "#b8803e", T: "#c99246",
    G: "#dfad53", Y: "#f6cc78", I: "#ffdd92", F: "#fff4c6"
  };
  const ink = new Array(size*size);
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function arc(c,w,x,y,rx,ry,start,end,slope=0) {
    const p=[],n=1+Math.ceil(Math.max(rx,ry)*Math.abs(end-start)/2);
    for(let i=0;i<=n;i++){
      const v=start+(end-start)*i/n,dx=rx*Math.cos(v);
      p.push(x+dx,y+ry*Math.sin(v)+slope*dx);
    }
    line(c,w,...p);
  }
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const peel=pulse(t,6,19,22,36)+.38*pulse(t,36,41,42,50);
    const x=27,y=20,h=24;
    // 紙芯の中に下の縁が見えるように円筒を重ねる
    disk("O","J",x,y,25.75,13.45,h);
    disk("I","T",x,y-1,25.6,13.15,h-1);
    for(let i=-25;i<=25;i++){
      const v=Math.sqrt(1-(i/25.7)**2);
      const c=i<-23?"O":i<-20?"G":i<-17?"Y":i<-13?"F":i<-7?"I":i<-5?"Y":i<1?"G":i<9?"Y":i<18?"G":"T";
      rect(c,x+i,y+13*v-1,1,h-2);
    }
    arc("O",1,x,y+h-2,25.5,13,.18,3);
    arc("H",2,x,y+1,24.8,13,.05,3.1);
    arc("J",1,x,y,25.25,13,.14,3.07);
    oval("I",x,y-1,25.6,13.25);
    arc("F",2,x,y-1,23.6,12.3,1.7,5.82);
    arc("Y",2,x,y-1,24,12.35,.1,1.6);
    oval("J",x,y-1,18.75,9.65);
    oval("W",x,y,17.6,8.7);
    for(let i=-17;i<=17;i++){
      const u=Math.sqrt(1-(i/17.7)**2);
      const top=y-u*8.8,bottom=y+u*8.8;
      const cut=y+8-u*8.8;
      for(let j=Math.ceil(top);j<=bottom;j++){
        dot(j>=cut+1?"":j>=cut?"B":i<-12?"A":i>12?"S":i>7?"C":"W",x+i,j);
      }
    }
    arc("O",1,x,y-1,18.6,9.35,.14,2.93);
    arc("F",1,x,y-1,20.1,10.65,.47,2.5);
    // 右の切り口だけが浮き、巻き面に戻る
    const ry=u=>31-(u-37)*.61+Math.max(0,u-51)*1.12-6*peel*(u-37)/25;
    for(let i=37;i<=62;i++){
      const k=ry(i);
      rect(i===37||i===62?"H":i<40?"O":i<51?"G":i===51?"T":i<60?"I":"Y",i,k,1,24);
      rect("H",i,k,1,2);
      rect("J",i,k+22,1,2);
      if(i>51&&i<61)rect("F",i,k+2,1,2);
    }
  }
  return function(frame = 0) {
    const t = frame % 60;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/60);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return tape_iso;
},
function(){
const briefcase_iso = (() => {
  // ブリーフケース　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#453049", W: "#fffefd", j: "#49212b", H: "#703422",
    J: "#9c4926", O: "#c36b32", T: "#e99147", G: "#ffbe24", Y: "#ffed6f",
    I: "#ffc779"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
  }
  function pulse(t,start,peak,hold,end) {
    return Math.max(0,Math.min(1,(t-start)/(peak-start),(end-t)/(end-hold)));
  }
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function rect(c,x,y,w,h) {
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) dot(c,x+i,y+j);
  }
  function line(c,w,...p) {
    const r=(w-1)/2;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y;
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))));
      for(let k=0;k<=n;k++){
        const u=Math.round(x+dx*k/n-r),v=Math.round(y+dy*k/n-r);
        if(w===1) dot(c,u,v);
        else for(let j=0;j<w;j++) for(let h=0;h<w;h++)
          if((j-r)**2+(h-r)**2<=w*w/4) dot(c,u+h,v+j);
      }
    }
  }
  function poly(c,...p) {
    const ys=p.filter((_,i)=>i%2);
    for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){
      const cuts=[];
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        if((p[i+1]>y)!==(p[j+1]>y))
          cuts.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        for(let x=Math.ceil(cuts[i]);x<=cuts[i+1];x++) dot(c,x,y);
    }
    line(c,1,...p,p[0],p[1]);
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const left=pulse(t,5,10,14,20),right=pulse(t,22,27,31,37);
    // 側面の蛇腹と底
    poly("j",2,25,45,4,51,4,60,9,62,12,62,39,60,43,19,63,14,63,3,57,2,54);
    poly("H",3,26,16,32,16,62,4,56,3,53);
    poly("J",4,28,13,32,13,58,5,54);
    line("j",2,7,34,7,51,11,55);
    line("O",1,5,33,5,51,8,54);
    panel("H",16,33,46,30);
    panel("J",18,34,42,27);
    panel("H",18,56,42,5);
    line("j",1,60,22,60,41,19,62);
    // 革の折り返し
    poly("O",3,25,45,4,51,4,60,9,61,12,20,33,16,33,4,28);
    line("T",1,5,25,45,5,49,5,58,9);
    panel("j",16,33,47,17);
    panel("H",16,33,46,15);
    panel("J",16,32,46,14);
    panel("O",17,32,43,11);
    panel("T",17,31.5,41,1);
    panel("I",22,29,13,1);
    line("O",1,18,45,58,25);
    line("T",1,4,27,15,32);
    // 上面の持ち手
    line("j",6,23,21,23,12,26,9,38,3,41,4,41,13);
    line("J",4,23,22,23,12,26,9,38,3,41,4,41,13);
    line("O",2,22,19,22,12,25,9,37,3,40,3);
    line("T",1,25,8,37,2);
    for(const x of [23,41])block("Y","O","G",x,20-(x-23)/2,4,5,2,"O");
    // 片方ずつ持ち上がる金具
    for(const [x,k] of [[21,left],[47,right]]){
      const y=39-(x-21)/2,f=Math.round(4*k);
      panel("j",x,y-2,10,18);
      panel("J",x+1,y+3,8,12);
      panel("O",x+2,y+5,6,9);
      panel("T",x+2,y+5,2,9);
      panel("j",x,y-f,11,11);
      panel("H",x+1,y-f+.5,9,9);
      panel("G",x+1,y-f-.5,8,5);
      panel("Y",x+2,y-f,5,3);
      panel("W",x+2,y-f,3,1);
      panel("O",x+2,y-f+6,7,3);
      panel("G",x+2,y-f+6,4,2);
      if(k===1)spark("W",x+2,y-f-1,2);
    }
  }
  return function(frame = 0) {
    const t = frame % 54;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/54);
    
    for(let y=0; y<size; y++) {
      let previous = "", start = 0;
      for(let x=0; x<=size; x++) {
        const i = x+y*size;
        const color = x===size ? "" : ink[i] ||
          (ink[i-1] || ink[i+1] || ink[i-size] || ink[i+size] ? "K" : "");
        if(color !== previous) {
          if(previous) {
            ctx.fillStyle = palette[previous];
            ctx.fillRect(start, y, x-start, 1);
          }
          previous = color;
          start = x;
        }
      }
    }
    return canvas;
  };
})();
return briefcase_iso;
}
]);
