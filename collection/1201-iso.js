window.pixelBatch("1201-iso",[
function(){
const usbcable_iso = (() => {
  // USBケーブル　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 11, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#6888b9", A: "#99bce6", C: "#dbf1ff",
    W: "#fffef9"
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
    const f=pulse(t,3,15,17,31)-.4*pulse(t,30,34,35,41),d=Math.round(2*f);
    const l=13-d,r=49+d;
    // 先端を左右に開くとケーブル中央のたるみが浅くなる。
    const cord=[l,33,l+1,65-2*d,r+4,64-d,r,33];
    curve("B",8,...cord);
    curve("A",6,...cord);
    curve("W",4,l-1,33,l,62-2*d,r+3,61-d,r-1,33);
    curve("C",1,l-2,34,l-2,62-2*d,r+1,61-d,r-2,33);
    // 左の広い角形コネクター
    block("A","S","B",l,25,5,5,9,"S");
    panel("C",l-4,29,4,4,.5);
    panel("A",l,31,5,3);
    block("A","A","S",l,12,12,11,13,"B");
    panel("W",l-10,18,10,10,.5);
    panel("C",l,23,11,10);
    panel("A",l+2,25,6,2);
    panel("A",l+2,28,6,2);
    line("C",1,l-9,29,l,33,l+9,29);
    block("C","S","A",l,0,9,9,13,"W");
    poly("B",l-6,4.5,l,1.5,l+6,4.5,l,7.5);
    poly("S",l-3,6,l,4.5,l+3,6,l,7.5);
    panel("S",l,9,10,9);
    panel("A",l,9,9,7);
    panel("C",l-8,6,8,10,.5);
    panel("B",l-7,9.5,3,3,.5);
    panel("B",l-3,11.5,3,3,.5);
    // 右は角を丸めた小型端子
    disk("S","S",r,28,4.3,2.3,10);
    panel("C",r-3,33,4,3,.4);
    disk("C","S",r,20,9.65,4.6,12);
    disk("W","C",r,19,9.25,4.5,11);
    arc("A",2,r,30,8.8,4.2,.1,1.42);
    line("W",3,r-6,22,r-6,31);
    disk("A","S",r,11,6.45,3.1,10);
    panel("A",r-5,13,9,8,.15);
    rect("C",r-5,14,3,6);
    oval("C",r,11,6.2,2.8);
    oval("B",r,11,4.55,1.8);
    line("A",1,r-2,12,r+2,12);
    if(t>=8&&t<=15){
      const y=15-t;
      panel("W",l-8,6+y,8,1,.5);
      panel("W",l,10+y,8,1);
      panel("W",r-4,14+y,8,1,.12);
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
return usbcable_iso;
},
function(){
const computermouse_iso = (() => {
  // パソコン用マウス　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9"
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
  function ball(ramp,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const u=(i-x)/rx,h=Math.sqrt(Math.max(0,1-u*u)),b=y+slope*(i-x);
      for(let j=Math.ceil(b-h*ry);j<=b+h*ry;j++){
        const v=(j-b)/ry;
        dot(shade(ramp,u,v,Math.sqrt(Math.max(0,1-u*u-v*v))),i,j);
      }
    }
  }
  function draw(t,a) {
    const click=pulse(t,24,26,29,32)+pulse(t,33,35,37,40)>=.5;
    const roll=Math.round(14*pulse(t,2,16,39,47));
    // 手前の膨らみに沿って回り込む底の濃紺の帯
    const body=[5,33,11,20,22,10,33,5,43,5,53,10,59,17,60,25,56,36,45,48,36,53,24,55,13,52,6,46,4,40];
    for(let h=8;h>=0;h--)poly(h>=7?"D":h>=4?"B":h?"S":"A",...body.map((n,i)=>i%2?n+h:n));
    ball("BSAAACW",28,35,23.9,20.35,-.13);
    arc("C",2,26,34,20,17,.45,2.94,-.08);
    oval("W",22,32,14.25,13.1,-.44);
    // 上面左右の独立したボタン
    poly("B",10,23,20,10,33,4,43,4,53,9,59,17,60,26,56,36,51,40,41,33,24,26);
    poly("A",33,25,45,6,54,11,59,18,59,26,55,34,51,38,40,30);
    poly("C",35,24,45,6,54,11,57,17,57,24,52,33,43,30);
    poly("W",36,24,46,7,52,11,54,17,52,24,47,30);
    const h=click?2:0;
    poly(click?"B":"A",10,22+h,20,10+h,33,4+h,42,4+h,45,6+h,31,26+h,19,23+h);
    poly(click?"A":"C",12,21+h,21,10+h,32,5+h,43,5+h,30,25+h,17,22+h);
    poly(click?"C":"W",15,20+h,29,8+h,40,6+h,29,24+h);
    line("B",1,11,23+h,21,24+h,31,27+h,44,33,50,39);
    // 軸を挟むホイールの溝
    line("D",9,40,11,32,22);
    line("B",6,39,10,31,21);
    line("D",2,42,12,34,23);
    for(let i=0;i<11;i++)if((i+roll)%3===0){
      const x=38-.77*i,y=8+i;
      line("S",2,x-1,y,x+3,y+3);
      line("A",1,x-1,y,x+1,y+1);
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
return computermouse_iso;
},
function(){
const pctower_iso = (() => {
  // デスクトップパソコン本体　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2d2b46", B: "#404a69", S: "#768ab6", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", Q: "#0b5263", X: "#3bd7bf"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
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
  function draw(t,a) {
    for(const [x,y] of [[13,43],[32,52],[49,45]])block("B","K","D",x,y,6,4,5);
    block("A","D","B",30,1,25,22,35,"S");
    poly("B",12,12,30,3,51,13.5,33,22.5);
    line("C",1,10,12,33,23,53,13);
    panel("B",9,13,23,33,.5);
    panel("D",10,15,20,29,.5);
    panel("D",34,26,20,31);
    line("A",1,33,25,33,56);
    line("S",1,36,25,52,17);
    for(const x of [36,40]){
      panel("K",x,28-(x-36)/2,3,6);
      panel("S",x,29-(x-36)/2,3,1);
    }
    oval("K",48,25,4.5,5,-.42);
    oval("S",48,25,3.5,4,-.42);
    oval("Q",48,25,2.65,3,-.42);
    spark("X",48,25,2);
    dot("W",48,25);
    panel(t%16<10?"L":"V",45,34,5,1);
    panel(t%16<10?"U":"N",45,35,5,1);
    for(let i=0;i<8;i++)panel("K",36,40+2*i,16,1);
    // 通風孔の奥で五枚羽が回転する
    oval("K",19,31,8.65,10.6,.42);
    for(let i=0;i<5;i++){
      const b=Math.PI*(i*.4+t/8);
      const x=7*Math.cos(b),y=8.5*Math.sin(b)+.42*x;
      line("B",3,19,31,19+x,31+y);
      line("S",2,19+x,31+y,19+6*Math.cos(b+.45),31+8*Math.sin(b+.45)+2.5*Math.cos(b+.45));
    }
    oval("D",19,31,2.9,3,.44);
    for(let i=-2;i<=2;i++){
      const x=19+3*i,h=10-i*i;
      line("D",1,x,31+i*1.5-h,x,31+i*1.5+h);
    }
    for(let i=0;i<3;i++)panel("K",14,40+2*i,12,1,.5);
    for(const x of [12,27])rect("S",x,17+Math.floor((x-12)/2),2,2);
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
return pctower_iso;
},
function(){
const tablet_iso = (() => {
  // タブレット　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 13, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    W: "#fffef9", Q: "#0b679b", Z: "#0b9bb7", X: "#13cabc", z: "#6df6db",
    b: "#2441a4", c: "#1164c9", d: "#439aff", n: "#9be7ff"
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
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function draw(t,a) {
    const glow=pulse(t,3,16,25,42);
    // 薄い銀のフレームと黒い縁
    const frame=[13,20,46,3,49,3,51,5,51,43,49,47,17,63,12,63,9,60,9,25];
    for(let i=5;i>=0;i--)poly(i>3?"B":i?"S":"A",...frame.map((n,j)=>j%2?n-i/2:n-i));
    line("W",1,6,23,10,19,42,3);
    line("A",1,6,24,6,55);
    panel("B",51,13,2,8);
    poly("K",14,21,47,4,50,6,50,43,47,47,17,62,11,61,10,59,10,26);
    panel("D",11,25,39,36);
    for(let i=0;i<34;i++)for(let j=0;j<34;j++){
      const u=4+i*31/33,v=5+j*38/33;
      const k=u+.94*v;
      let c=k<17?"z":k<25?"X":k<39?"Z":k<46?"Q":k<54?"c":k<68?"d":k<71?"n":"b";
      if(glow>.4)c=c==="Q"?"Z":c==="b"?"c":glow>.87&&c==="Z"?"X":c;
      if((i===2&&j<=4&&j>=2)||(j===2&&i>=2&&i<=6))c="W";
      const flash=Math.round(u)+Math.round(v*.5)-(2*t-11);
      if(flash===6||flash>=0&&flash<=3)c=flash<2?"W":"n";
      dot(c,13+i,26+j+Math.round(-i/2));
    }
    oval("B",30,14,1.9,1.75,-.4);
    dot("W",30,14);
    panel("S",27,55.5,8,1);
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
return tablet_iso;
},
function(){
const speaker_iso = (() => {
  // スピーカー　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", H: "#703422", J: "#9c4926", O: "#c36b32",
    T: "#e99147", I: "#ffc779"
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
  function shade(ramp,u,v,z) {
    const i=Math.floor((.23+.48*z-.29*u-.39*v)*ramp.length);
    return ramp[Math.min(ramp.length-1,Math.max(0,i))];
  }
  function ball(ramp,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const u=(i-x)/rx,h=Math.sqrt(Math.max(0,1-u*u)),b=y+slope*(i-x);
      for(let j=Math.ceil(b-h*ry);j<=b+h*ry;j++){
        const v=(j-b)/ry;
        dot(shade(ramp,u,v,Math.sqrt(Math.max(0,1-u*u-v*v))),i,j);
      }
    }
  }
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const beat=Math.max(pulse(t,0,2,3,8),pulse(t,8,10,10,15)*.65,pulse(t,17,20,21,27),pulse(t,23,25,26,31)*.8);
    const high=Math.round(beat*Math.sin(t*2.3));
    // 厚い木製の箱
    block("O","H","J",40,1,14,30,40,"H");
    line("T",2,13,16,40,2,51,8);
    line("O",1,39,1,41,1);
    line("I",1,17,14,35,5);
    line("O",1,11,18,11,53,22,59);
    panel("J",13,20,8,33,.5);
    panel("H",16,24,1,24,.5);
    line("H",1,19,30,19,47);
    panel("O",25,23,29,38);
    panel("J",26,24,27,35);
    panel("H",27,25,25,32);
    line("T",1,24,23,53,9);
    rect("T",24,23,1,36);
    for(const x of [27,50])for(const y of [25,55]){
      const v=y-Math.round((x-27)*.5);
      oval("K",x,v,1.35,1.35);
      dot("A",x,v-1);
    }
    function cone(x,y,r,g){
      const s=-.42;
      oval("K",x,y,r+1,r+1,s);
      oval("B",x,y,r,r,s);
      arc("S",1,x,y,r-.2,r-.3,2.8,4.65,s);
      oval("D",x,y,r-1.5,r-1.3,s);
      const h=r*g*.72;
      oval("B",x,y,h,h,s);
      arc("S",2,x,y,h-.9,h-1,.14,2.48,s);
      arc("D",1,x,y,h*.72,h*.7,2.6,5.12,s);
      oval("D",x,y,r*.44*g,r*.46*g,s);
      ball("BSACW",x+1,y-1,r*.4*g,r*.42*g,s);
    }
    cone(39,24+high,5.1,1);
    cone(39+beat*.6,42,9.35+1.59*beat,1+.05*beat);
  }
  return function(frame = 0) {
    const t = frame % 36;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/36);
    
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
return speaker_iso;
},
function(){
const router_iso = (() => {
  // 無線ルーター　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 13;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", V: "#183531", U: "#0ca156", L: "#6bff65",
    Q: "#174455"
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
    for(const [x,y] of [[8,43],[23,48],[51,35]])block("S","D","D",x,y,6,6,5);
    for(const [x,y] of [[7,33],[40,16.5]]){
      disk("B","D",x,y-17,3.55,2,18);
      oval("B",x,y-17,3.4,2.7);
      rect("B",x-2,y-17,3,16);
      rect("S",x-2,y-17,1,14);
      disk("B","D",x,y-2,4.45,2.1,6);
    }
    // 前面に黒い表示窓
    block("C","S","A",44,16,17,42,13,"A");
    poly("W",3,36,44,16,60,24,19,44);
    panel("A",3,38,16,10,.5);
    panel("C",4,38,14,3,.5);
    panel("C",19,45,43,10);
    panel("S",20,47.5,41,9);
    panel("B",21,48,39,7);
    panel("D",22,49,37,5);
    line("W",1,19,46,59,26);
    line("A",1,6,49,18,55);
    // 天面に並ぶ溝
    for(let i=0;i<8;i++){
      const x=13+i*3.5,y=34-1.75*i;
      line("A",2,x,y,x+7,y+3.5);
      line("S",1,x,y,x+7,y+3.5);
    }
    const rhythm=[0xffff,0xe5f4,0xd958,0xb462,0x9f5b];
    rhythm.forEach((bits,i)=>{
      const on=bits&(1<<Math.floor(t/3)),x=24+5*i,y=49-2.5*i;
      panel(on?"L":"V",x,y,3,1);
      panel(on?"U":"Q",x,y+1,3,1);
      if(on)dot("W",x,y);
    });
    panel("S",50,36,6,2);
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
return router_iso;
},
function(){
const powerplug_iso = (() => {
  // 電源プラグ　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const d=Math.round(3*pulse(t,4,12,18,32));
    // 手元のコードだけを曲げて差し込む
    curve("D",9,5,54,10,54,9+d,47-d,21+d,44-d);
    curve("B",5,5,53,9,53,11+d,46-d,21+d,43-d);
    curve("S",1,3,52,9,52,10+d,44-d,18+d,42-d);
    function face(c,...p){poly(c,...p.map((v,i)=>v+(i%2?-d:d)));}
    function edge(c,w,...p){line(c,w,...p.map((v,i)=>v+(i%2?-d:d)));}
    // 二枚の平たい刃を同じ角度で出す
    for(let i=0;i<2;i++){
      const x=42+14*i+d,y=8+7.5*i-d;
      block("W","B","A",x,y,4,21,8,"S");
      line("C",2,x+3,y+3,x-10,y+9.5);
      panel("S",x-11,y+17,16,1);
      oval("B",x-1,y+8,1.5,1.6,-.5);
      dot("S",x-1,y+9);
    }
    tube("DDBBS",14+d,44-d,6,24+d,38-d,9);
    edge("D",2,12,38,21,45);
    edge("B",1,13,37,23,43);
    face("D",9,30,25,18,32,17,50,27,51,37,45,42,30,49,23,48,11,42,9,39);
    face("B",10,29,25,18,32,18,50,27,49,32,30,42,24,42,10,34);
    face("S",11,29,26,20,44,29,25,38);
    face("B",14,31,26,24,40,31,25,39);
    edge("A",1,12,29,24,22);
    for(let i=0;i<3;i++)edge("D",2,20+i*5,31+i*2.5,25+i*5,28.5+i*2.5);
    edge("S",1,15,38,23,42);
    face("D",21,18,25,14,32,14,50,23,54,27,54,35,47,39,46,34,42,30,22,21);
    face("B",22,18,27,14,31,14,49,23,52,26,52,33,48,35,47,31,43,28);
    face("S",23,17,28,14,31,14,50,24,51,27,46,29);
    edge("C",2,26,17,31,16,45,23);
    edge("A",1,46,24,49,26);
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
return powerplug_iso;
},
function(){
const memorycard_iso = (() => {
  // メモリーカード　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#20243c", B: "#3d5482", S: "#778bb2", A: "#abc2df",
    W: "#fffef9", J: "#9f4b17", T: "#e89519", G: "#ffbf23", Y: "#fff28a",
    a: "#203a6f"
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
    const dy=Math.round(6*pulse(t,3,8,36,42));
    // 金の接点側を上に向けたカード。右肩だけが斜めに落ちる。
    const outline=[6,18,35,3,48,7,58,43,56,46,22,63,18,62,10,37,9,31,6,22];
    for(let h=4;h>=0;h--)poly(h>=3?"D":h?"a":"B",...outline.map((n,i)=>n+(i%2?h*.5:-h)));
    poly("a",8,19,35,5,46,9,56,43,21,61,10,27);
    line("S",1,7,18,35,4,47,8);
    line("B",2,15,32,49,15);
    // 下部の無地のくぼみと成形線
    poly("D",17,38,47,23,52,42,22,57);
    poly("a",19,39,46,25,50,41,23,54);
    line("B",2,21,40,24,49);
    line("B",1,25,50,48,38.5);
    line("B",1,33,43,48,35.5);
    line("S",1,19,38,46,24.5);
    poly("D",9,20,35,7,44,10,46,20,13,36);
    for(let i=0;i<8;i++){
      const start=i===7?8:i%4===2?5:3,shine=t-6-2*i;
      const origin=10+4*i,top=21-2*i;
      for(let x=origin;x<=origin+7;x++)for(let y=top-1;y<=top+14;y++){
        const u=x-origin,v=y-top;
        const j=3+Math.round((v+.5*u)/1.14);
        const col=u-Math.round((j-3)*.28);
        if(col<0||col>2||j<start||j>16)continue;
        let c=j===16?"J":j>=14?"T":j<start+3?"Y":"G";
        const k=Math.abs(j-shine);
        if(k<4)c=k<2?"W":"Y";
        dot(c,x,y);
      }
    }
    // 左のスライドスイッチ
    line("D",6,9,32,12,43);
    block("W","S","A",7+Math.round(dy/3),29+dy,4,4,4,"B");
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
return memorycard_iso;
},
function(){
const compactdisc_iso = (() => {
  // 光ディスク　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#8892bb", A: "#aeb9dd", C: "#dadff7",
    W: "#fffef9", F: "#fff6b3", Z: "#b5e5ff95", z: "#91eed9", d: "#c1c7ff",
    n: "#bdedff", i: "#aca2ef"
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
    const s=-.23;
    disk("A","B",32,30,30.45,21.6,5,s);
    arc("S",2,32,33,30,21,.05,3.09,s);
    oval("C",32,30,30.35,21.5,s);
    arc("W",1,32,30,29,20.7,2.76,5.22,s);
    // ディスク面の半径と偏角から各色の扇形を描く
    for(let x=3;x<=61;x++)for(let y=8;y<=52;y++){
      const u=(x-32)/30.3,v=(y-30-s*(x-32))/21.5,r=Math.hypot(u,v);
      if(r>.93||r<.34)continue;
      const theta=Math.atan2(v,u)-a,k=Math.abs(Math.sin(theta+.56)),c=Math.cos(2*theta+2.15);
      let color=k<.085?"W":k<.23?"n":k<.39?"d":c<-.8?"i":c>.87?"z":c<-.22?"A":"C";
      if(Math.abs(Math.cos(theta-.32))<.16)color="F";
      if(r>=.865)color=color==="W"?"W":"S";
      dot(color,x,y);
    }
    // 半透明の内周。中央は貫通。
    oval("S",32,30,11.7,8.4,s);
    oval("A",32,30,10.7,7.55,s);
    oval("Z",32,30,9.5,6.65,s);
    arc("W",1,32,30,10.4,7.35,2.66,4.86,s);
    arc("C",1,32,30,10.35,7.15,.25,1.65,s);
    oval("B",32,30,6.55,4.35,s);
    oval("",32,30.7,5.9,3.85,s);
  }
  return function(frame = 0) {
    const t = frame % 72;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/72);
    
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
return compactdisc_iso;
},
function(){
const solarpanel_iso = (() => {
  // 太陽光パネル　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#4768b1", A: "#8eb1e1", C: "#dbf1ff",
    W: "#fffef9", a: "#192349", b: "#1b4daa", c: "#225dcc", d: "#48d4fc",
    n: "#9afaff", g: "#1b357c"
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
  function draw(t,a) {
    const light=t*2-16;
    // 斜めに立てたパネルの断面と銀のアルミ枠
    poly("B",2,24,44,3,61,36,61,42,20,63,16,62,2,30);
    poly("S",2,24,18,54,18,60,2,30);
    panel("A",19,57,43,3);
    panel("B",19,59,43,2);
    panel("C",20,55,18,2);
    poly("C",2,24,44,3,61,36,19,57);
    line("W",2,18,54,3,24,43,4);
    poly("S",4,24,43,5,59,35,20,55);
    // 五列四段のセル。銀色の導線を反射に合わせて光らせる。
    for(let x=5;x<=59;x++)for(let y=5;y<=54;y++){
      const v=(y-24+.5*(x-5))/1.25,u=x-5-.5*v;
      if(u<0||u>=38||v<0||v>=28.8)continue;
      const i=(u+.1)%7.6,j=(v+.1)%7.2;
      const d=3+u*1.17+Math.round(v/2)-light;
      let c=i<.93||j<.93?"A":j>6.1?"a":j<2?"b":i>=3.5&&i<4.4?"S":u+v*.52<15?"c":"g";
      if(Math.abs(d)<5||Math.round(d)===8)c=c==="A"||c==="S"?"W":Math.abs(d)<2?"n":"d";
      else if(d<-4&&d>-14&&c==="g")c="c";
      dot(c,x,y);
    }
    panel("W",19,56,42,1);
    panel("A",19,57,42,2);
    panel("C",19,57,15,1);
    panel("C",3,24,42,1);
    panel("W",3,23,41,1);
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
return solarpanel_iso;
}
]);
