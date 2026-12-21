window.pixelBatch("1291-iso",[
function(){
const checkbox_iso = (() => {
  // チェックボックス　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", B: "#59587b", S: "#7182ad", A: "#9dbae5", C: "#deefff",
    W: "#fffefd", a: "#143478", b: "#1959be", c: "#1f91f4", d: "#5dcaff",
    n: "#abefff"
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
  function draw(t,a) {
    const time=(t+37)%60,fill=pulse(time,5,14,43,55),write=pulse(time,12,23,41,48);
    // 角丸の選択欄を右手前へ向けた金属枠
    const face=[11,24,14,19,49,2,55,2,59,6,59,38,56,43,20,60,14,60,11,56];
    for(let i=7;i>=0;i--)poly(i>5?"B":i>3?"S":i?"A":"C",...face.map((v,j)=>j%2?v-i*.5:v-i));
    poly("W",11,24,14,19,49,2,55,2,59,6,57,9,18,29,16,57,11,56);
    line("C",2,5,23,8,18,44,1,48,1);
    line("W",1,8,18,28,8);
    line("S",2,8,29,8,54,10,57,14,59);
    // 円形に広がる色を角の内側で止める
    const radius=Math.ceil(fill*35);
    for(let i=-21;i<=21;i++)for(let j=-19;j<=19;j++){
      const x=35+i,y=31+j+Math.round(-.5*i);
      const edge=Math.max(Math.abs(i)-21,Math.abs(j)-19,(Math.abs(i)+Math.abs(j)-35)*.7);
      if(edge>0)continue;
      const blue=fill>0&&Math.hypot(i,j*1.12)<=radius;
      const c=blue?(edge>-1?"a":j>14||i>19?"b":j< -10||j< -i*.28-3?"d":"c"):
        edge>-2?"S":edge>-4?"C":"W";
      dot(c,x,y);
      if(blue&&j>=-16&&j<=-14&&i>=-16&&i<0)dot(i< -9?"W":"n",x,y);
    }
    // 勾配の違う二辺を左から出す
    if(write){
      const end=17+Math.round(35*write);
      for(let x=17;x<=end;x++){
        const i=x-17;
        const y=i<12?35+i*.51:41-(i-12)*1.23;
        const r=Math.min(4,(i+1)*1.4,(36-i)*1.6);
        rect("a",x,y-r+2,1,Math.round(2*r+3));
        rect("C",x,y-r,1,Math.round(2*r+3));
        rect("W",x,y-r,1,Math.round(2*r+1));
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
return checkbox_iso;
},
function(){
const radiobutton_iso = (() => {
  // ラジオボタン　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 76, ox = 6, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", B: "#59587b", S: "#7182ad", A: "#9dbae5", C: "#deefff",
    W: "#fffefd", a: "#143478", b: "#1959be", c: "#1f91f4", d: "#5dcaff",
    n: "#abefff"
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
  function draw(t,a) {
    const time=(t+29)%56,on=pulse(time,7,13,36,43);
    const pop=pulse(time,10,16,16,21)-.43*pulse(time,20,22,23,27);
    const amount=.82*on+.1*pop,gray=on<.42,s=-.27;
    const [deep,shadow,base,light,shine]=gray?"BSACW":"abcdn";
    // 丸い外周の奥にある厚み
    for(let i=7;i>=0;i--){
      const k=Math.max(0,i-4)*.45;
      oval(i>5?deep:shadow,35-i,32-i*.5,25.6-k,26.8-k,s);
    }
    oval(base,35,32,25.45,26.85,s);
    arc(light,4,35,32,23.65,24.95,2.65,5.93,s);
    arc(shine,3,35,32,23.05,24.3,3.38,5.16,s);
    arc("W",2,35,32,22.6,24.35,3.55,4.25,s);
    arc(shadow,2,35,32,24.6,25.9,.15,2.55,s);
    // 白いくぼみを残して中心だけが弾む
    oval(deep,35,32,19.65,20.45,s);
    oval(gray?"A":"b",35,33,19.15,19.85,s);
    oval("C",34,34,18.1,18.85,s);
    oval("W",33,35,16.8,17.45,s);
    arc(light,1,35,32,20.35,21.2,.31,2.85,s);
    if(amount>0){
      const r=13.15*amount,k=13.95*amount;
      for(let i=Math.round(4*amount);i>=0;i--)oval(i>1?"a":"b",36-i,34-i*.47,r,k,s);
      oval("c",36,33,r*.96,k*.95,s);
      arc("d",Math.max(1,Math.round(5*amount)),36,33,r*.8,k*.72,3.13,5.91,s);
      arc("n",Math.max(1,Math.round(3*amount)),36,33,r*.77,k*.7,3.55,5.28,s);
      arc("W",Math.max(1,Math.round(2*amount)),36,33,r*.74,k*.65,3.9,4.6,s);
    }
  }
  return function(frame = 0) {
    const t = frame % 56;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/56);
    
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
return radiobutton_iso;
},
function(){
const listview_iso = (() => {
  // リスト表示　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 5;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", C: "#deefff", W: "#fffefd", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };
  const ink = new Array(size*size);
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    for(let i=0;i<3;i++){
      const k=t-12*i,press=pulse(k,1,4,6,10),wave=pulse(k,4,10,12,19),retreat=pulse(k,0,3,4,9);
      const y=10+17*i,d=Math.round(press);
      // 丸い点の上面が沈む
      const w=7.1-.75*press,h=5.12-1.15*press;
      disk("c","a",10,y+d,w,h,3-d);
      oval("b",10,y+1,w,h);
      oval("c",10,y+d,w-.45,h);
      oval("d",9,y-2+d,w*.73,h*.63);
      line("n",2,6,y-2+d,9,y-4+d,12,y-4+d);
      line("W",1,6,y-2+d,9,y-3+d);
      if(press>.4)spark("W",9,y-1,Math.round(3*press));
      // 右端だけが長くなり、線の中を照りが走る
      const len=Math.round(31*(1+.1*(wave-retreat)));
      const u=23+len,v=y+4+Math.round(len*.31);
      const bar=[21,y+2,24,y,28,y,u+2,v-4,u+5,v-2,u+5,v+1,u+2,v+4,u-2,v+4,23,y+8,21,y+6];
      for(let j=3;j>=0;j--)poly(j>1?"a":j?"b":"c",...bar.map((n,i)=>i%2?n+j:n));
      poly("d",22,y+3,25,y+1,28,y+1,u+1,v-3,u+3,v-1,u+2,v+1,26,y+5,23,y+5);
      line("n",2,24,y+3,27,y+2,u,v-2);
      line("W",1,25,y+2,29,y+3,36,y+5);
      if(k>=6&&k<18){
        const f=2*(k-6);
        line("W",2,27+f,y+3+.31*f,30+f,y+4+.31*f);
      }
    }
  }
  return function(frame = 0) {
    const t = frame % 48;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/48);
    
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
return listview_iso;
},
function(){
const rightarrow_iso = (() => {
  // 右矢印　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", a: "#143478", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff", n: "#abefff"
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
  function draw(t,a) {
    const front=Math.round(4*pulse(t,4,11,13,25));
    const rear=Math.round(2*pulse(t,8,15,19,30));
    const x=29+front,y=29+Math.round(front*.5),u=2+rear,v=16+Math.round(rear*.5);
    // 手前に見える厚い縁を先に、伸びる軸と矢じりを一体で描く
    const shape=[u,v-6,u+3,v-9,x,y-10,x,y-22,x+3,y-23,x+29,y+11,x+29,y+15,x+27,y+17,x+2,y+23,x,y+21,x,y+10,u+2,v+9,u,v+6];
    for(let i=8;i>=0;i--)poly(i>=6?"a":i?"b":"c",...shape.map((n,j)=>j%2?n+i:n));
    poly("d",u+1,v-6,u+4,v-8,x+1,y-9,x+1,y-21,x+3,y-21,x+26,y+10,x+5,y,x+3,y+2,u+1,v-1);
    poly("c",x+4,y-13,x+23,y+9,x+25,y+14,x+5,y+19,x+4,y+11);
    line("n",3,u+3,v-5,u+5,v-6,x+3,y-6,x+3,y-18,x+15,y-3);
    line("W",2,u+4,v-5,u+6,v-6,u+15,v-2);
    line("W",2,x+3,y-18,x+9,y-11);
    line("d",2,x+9,y+19,x+23,y+15,x+25,y+13);
    poly("b",x+2,y+22,x+24,y+16,x+24,y+19,x+2,y+25);
    poly("b",u+2,v+7,x,y+8,x,y+12,u+3,v+12);
    line("a",1,x,y+10,x,y+19);
  }
  return function(frame = 0) {
    const t = frame % 40;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/40);
    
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
return rightarrow_iso;
},
function(){
const backtotop_iso = (() => {
  // ページの先頭へ　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", W: "#fffefd", Y: "#c8ff96", V: "#0a4533", N: "#0b753c",
    U: "#0faf4a", L: "#80f36b", X: "#31d65c", z: "#c7ffdf"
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
  function draw(t,a) {
    const h=Math.round(3*pulse(t,3,12,13,20)+2*pulse(t,20,25,26,35));
    // 上の停止線は位置を固定。矢印の上昇に合わせて光を送る
    const cap=[11,13,13,10,49,0,52,1,52,5,50,7,14,17,11,16];
    for(let i=3;i>=0;i--)poly(i===3?"V":i?"N":"U",...cap.map((v,j)=>v+(j%2?i:-i*.8)));
    line("X",4,13,13,49,3);
    line("L",2,13,12,49,2);
    line("z",1,14,12,34,6);
    if(t>=11&&t<19){
      const x=14+(t-11)*4,y=13-(x-14)*.28;
      line("W",2,x,y,x+5,y-1.6);
    }
    // 直立した太い軸、斜めに回り込む三角の肩
    function up(z,...p){
      return p.map((v,i)=>v+(i%2?z-h:-.85*z));
    }
    const arrow=[9,45,29,24,33,23,55,33,55,36,42,40,42,51,40,53,24,58,21,56,21,45,10,48];
    for(let j=4;j>=0;j--)poly(j>2?"V":j?"N":"U",...up(j,...arrow));
    poly("X",...up(0,11,45,30,25,33,24,53,34,40,38,40,51,24,56,24,42));
    poly("L",...up(0,12,44,30,25,33,25,46,31,34,29,25,38));
    line("Y",2,...up(0,15,41,30,26,33,25,39,28));
    line("W",2,...up(0,21,35,28,28));
    line("L",3,...up(0,26,42,26,52));
    line("Y",1,...up(0,26,43,26,50));
    line("U",1,...up(0,39,41,39,50));
    line("N",1,...up(0,43,40,54,37));
  }
  return function(frame = 0) {
    const t = frame % 44;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/44);
    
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
return backtotop_iso;
},
function(){
const prohibition_iso = (() => {
  // 禁止　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", M: "#9b1136", E: "#cd1737", R: "#fa3745",
    P: "#ff7371", I: "#ffada0"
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
  function draw(t,a) {
    const press=pulse(t,4,10,11,17)-.24*pulse(t,17,20,20,25);
    const scale=1-.09*press,s=-.22;
    const r=26.5*scale,h=27.45*scale;
    // 斜め俯瞰の輪。奥の赤い側面がくり抜きの中に見える
    for(let z=6;z>=0;z--){
      const x=35-z,y=32-Math.round(z*.5);
      for(let i=-Math.floor(r);i<=r;i++){
        const u=i/r,b=h*Math.sqrt(1-u*u);
        for(let j=Math.ceil(i*s-b);j<=i*s+b;j++){
          const v=(j-s*i)/h,rad=Math.hypot(u,v),distance=Math.abs(v-u);
          if(rad<.67&&distance>.32)continue;
          let c=z>4?"M":"E";
          if(!z){
            c=rad>.95||rad<.71?"E":"R";
            if(rad>.83&&u+v<-.68)c="P";
            if(rad<.78&&u+v>.48)c="P";
            if(distance<.33)c=v-u>.22?"E":v-u<-.18?"P":"R";
            if(t>=22&&t<45&&distance<=.3){
              const lane=(t-22)*3+4;
              const d=Math.abs((u+v+Math.SQRT2)*25-lane+4);
              if(d<5)c=d<2?"W":"I";
            }
          }
          dot(c,x+i,y+j);
        }
      }
    }
    arc("I",3,35,32,r*.86,h*.86,4.09,4.85,s);
    arc("W",2,35,32,r*.85,h*.85,4.14,4.48,s);
    arc("P",1,35,32,r*.92,h*.92,1.35,2.67,s);
  }
  return function(frame = 0) {
    const t = frame % 52;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/52);
    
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
return prohibition_iso;
},
function(){
const stopwatch_iso = (() => {
  // ストップウォッチ　12fps・96コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", M: "#8f1636", R: "#f83032"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const down=pulse(t,3,6,8,11)+pulse(t,77,80,82,85);
    const dy=Math.round(3*down);
    const b=Math.max(0,Math.min(36,Math.floor((t-7)/2)))*Math.PI/18;
    // 押しボタンと側面のストッパー
    disk("A","B",30,8+dy,5.3,2.7,10);
    rect("S",27,9+dy,4,8);
    disk("A","D",30,5+dy,9.45,4.55,6);
    disk("C","S",30,5+dy,9.1,4.3,4);
    arc("A",2,30,7+dy,8,4,1.5,3.1);
    oval("W",28,4+dy,6.7,2.8);
    line("S",1,35,8+dy,38,6+dy);
    line("C",1,24,8+dy,27,10+dy);
    tube("DBSA",46,19,5.45,51,12,5.4);
    line("B",5,48,8,56,15);
    line("A",3,48,7,56,14);
    line("C",1,48,7,52,10);
    // 銀のケースの内側に一段下げた白い文字盤
    const slope=-.21;
    for(let z=6;z>=0;z--)oval(z>4?"D":z?"S":"B",34-z,38-.5*z,23.65,24.45,slope);
    arc("A",3,30,36,23,23.6,2.7,4.8,slope);
    arc("B",1,28,35,23.6,24.35,4.15,5.27,slope);
    oval("A",34,37,23.25,24.15,slope);
    arc("C",3,34,37,22.35,23.45,2,5.65,slope);
    arc("W",2,34,37,22.3,23.05,3.44,4.53,slope);
    arc("S",2,34,37,22.2,22.9,.12,1.6,slope);
    oval("B",34,37,20.75,21.55,slope);
    oval("C",34,38,20.15,21.15,slope);
    oval("W",34,39,19.45,20.4,slope);
    function pt(angle,r){
      const x=Math.sin(angle)*r*.94;
      return [34+x,38-Math.cos(angle)*r+x*slope];
    }
    for(let i=0;i<36;i++){
      const u=i*Math.PI/18;
      if(i%3)dot("S",...pt(u,18.35));
      else line("D",i%9===0?2:1,...pt(u,18),...pt(u,i%9===0?14:15.3));
    }
    line("R",2,...pt(b,-4),...pt(b,14.55));
    oval("M",34,38,3.5,3.8,slope);
    oval("R",34,37,2.85,2.8,slope);
    rect("W",33,36,2,1);
  }
  return function(frame = 0) {
    const t = frame % 96;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/96);
    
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
return stopwatch_iso;
},
function(){
const pricetag_iso = (() => {
  // 値札　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 10, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#78311a", O: "#db7510", T: "#ef9516",
    G: "#ffbd19", Y: "#ffeb67", I: "#fff0a1"
  };
  const ink = new Array(size*size);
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function draw(t,a) {
    const sway=Math.round(4*Math.sin(a)),angle=sway*.032;
    function tag(z,...p){
      return turn(46,17,angle,...p).map((v,i)=>v+(i%2?z:z*.22));
    }
    // 切り落とした二つの角、手前に見える金の厚み
    const shape=[3,33,35,6,53,4,58,7,57,26,24,55,20,55,3,37];
    for(let h=5;h>=0;h--)poly(h>=4?"H":h?"O":"T",...tag(h,...shape));
    poly("G",...tag(0,4,33,35,7,54,5,57,8,55,25,23,53,21,53,4,36));
    poly("Y",...tag(0,4,33,35,7,53,5,56,8,37,11,8,37,4,36));
    line("I",2,...tag(0,6,34,35,9,42,8));
    line("W",2,...tag(0,9,32,25,18));
    line("Y",2,...tag(0,22,51,54,24,55,18));
    line("T",1,...tag(0,9,37,22,49));
    line("O",1,...tag(0,4,37,19,53));
    // 振り子の支点を金具の中心に置く
    oval("H",46,18,8.65,7.45,.25);
    oval("O",46,16,8.35,7.05,.25);
    arc("I",2,46,16,7.45,6.4,3.14,5.66,.25);
    arc("Y",1,46,16,7.4,6.35,.15,2.7,.25);
    oval("H",46,16,5.5,4.75,.25);
    oval("",46,16.7,4.8,4.15,.25);
    line("W",1,39,13,41,11,43,10);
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
return pricetag_iso;
},
function(){
const imageicon_iso = (() => {
  // 画像　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 7, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", B: "#59587b", S: "#7182ad", A: "#9dbae5", C: "#deefff",
    W: "#fffefd", O: "#eb7616", T: "#ea9647", G: "#ffc217", Y: "#fff371",
    V: "#12482e", N: "#18733a", U: "#39ad32", L: "#91df38", Q: "#0b5263",
    Z: "#15875c", X: "#3ebb70", c: "#1f91f4", d: "#5dcaff", n: "#abefff"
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
  function draw(t,a) {
    const phase=(t+28)%64;
    const back=pulse(phase,2,13,40,55),front=pulse(phase,8,19,45,59),light=pulse(phase,13,25,39,49);
    // 白いフレームの上面と左の側面
    const frame=[10,25,13,20,53,3,58,3,61,7,61,36,58,40,17,58,13,58,10,55];
    for(let i=7;i>=0;i--){
      poly(i>5?"B":i>1?"S":i?"A":"C",...frame.map((v,j)=>v-(j%2?i*.5:i)));
    }
    poly("A",4,20,8,16,47,0,52,0,58,3,13,23,10,29);
    line("C",2,6,20,9,17,48,1,53,1);
    line("W",1,11,17,35,7);
    line("A",1,6,24,6,50,10,54);
    poly("W",10,25,13,20,53,3,57,3,59,6,59,35,56,38,16,55,12,54,10,52);
    panel("B",15,24,42,28,-.429);
    panel("S",16,25,40,27,-.429);
    panel("C",16,51,40,2,-.429);
    // 画面の中で太陽、奥の山、手前の山を順に重ねる
    const sunY=7+Math.round(11*(1-light));
    const rearY=14+Math.round(11*(1-back));
    const nearY=7+Math.round(14*(1-front));
    for(let i=0;i<39;i++){
      const x=17+i,top=26-Math.round(.429*i);
      for(let j=0;j<25;j++){
        let c=j<6?"c":j<16?"d":"n";
        const u=i-29,v=top+j-14-sunY+.18*u;
        if(1.04*u*u+v*v<34){
          c=v>3||u>3?"T":u+v< -1?"Y":"G";
          if((u+2)**2+(v+2)**2<4)c="W";
          if(v>=5)c="O";
        }
        const rear=j-rearY-Math.round(Math.abs(i-28)*.97);
        if(rear>=0)c=i>28||rear<1?"Q":rear<4?"L":"Z";
        if(rear>=4&&i<=28)c="X";
        if(rear>=3&&i>28)c="Z";
        const near=j-nearY-Math.round(Math.abs(i-14)*1.12);
        if(near>=0)c=near<1?"V":i>14&&near<4?"N":near<3?"Y":near<6&&i<=14?"L":"U";
        if(j>=23&&near>=0)c="N";
        dot(c,x,top+j);
      }
    }
    line("C",1,14,55,17,55,57,38);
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
return imageicon_iso;
},
function(){
const smiley_iso = (() => {
  // 笑顔　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", M: "#8b1031", R: "#e93344", P: "#ff7f72",
    H: "#78311a", J: "#b44b15", O: "#db7510", T: "#ef9516", G: "#ffc31b",
    Y: "#ffe660", I: "#fff0a1", F: "#fff8cd"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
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
  function draw(t,a) {
    const happy=pulse(t,7,17,25,35),blink=pulse(t,47,49,50,52);
    // 真円の厚みと斜め俯瞰の光。左側に外周の陰を残す
    for(let i=6;i>=0;i--)oval(i>=5?"J":i>=3?"O":"T",34-i,31+i*.48,27.55,28.45,-.16);
    oval("G",34,30,27.25,27.85,-.16);
    arc("Y",4,34,30,25.15,25.7,2.95,5.37,-.16);
    arc("I",4,34,30,23.7,24.35,3.45,4.62,-.16);
    arc("W",3,34,30,23.7,24.35,3.67,4.32,-.16);
    oval("F",13,25,1.65,2.55,.4);
    arc("Y",2,34,30,25.3,25.65,.25,1.18,-.16);
    arc("T",1,34,31,26.55,27.3,.4,2.4,-.16);
    // 丸い面に沿って、遠い方の目を少し高くする
    const close=happy>.6||blink>.68;
    for(const [x,y,r] of [[27,28,3.75],[48,24,3.25]]){
      if(close){
        curve("K",3,x-r-1,y+1,x,y-6,x+r+1,y);
      }else{
        const h=5.6*(1-Math.max(happy,blink*.85));
        oval("K",x,y,r,h,-.07);
        line("H",1,x-1,y+h-1,x+1,y+h-1);
        rect("W",x-1,y-Math.floor(h*.66),2,2);
      }
    }
    // 口角はそのままに、口が開いたら舌を見せる
    if(happy>.35){
      const q=.73+.27*happy;
      oval("M",24,37,1.7,1.45);
      oval("M",52,32,1.65,1.45);
      for(let i=-14;i<=14;i++){
        const f=i/14,top=35-i*.19+3*(1-f*f)*q;
        const base=35-i*.19+(12.3*(1-f*f)+3.2*f*f*(1-f*f))*q;
        for(let j=Math.round(top)-1;j<=Math.round(base)+1;j++){
          const dark=j<top||j>=base||Math.abs(i)>=13;
          let c=dark?"K":"M";
          const tongue=35-i*.19+7.35*q+.030*i*i;
          if(!dark&&j>=tongue)c=i<0&&i>-6&&j<tongue+1.5?"P":"R";
          dot(c,38+i,j);
        }
      }
    }else{
      curve("K",3,24,37,33,51,48,43,52,32);
      curve("H",2,26,38,36,46,45,42,51,33);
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
return smiley_iso;
}
]);
