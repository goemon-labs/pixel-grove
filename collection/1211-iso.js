window.pixelBatch("1211-iso",[
function(){
const camcorder_iso = (() => {
  // ビデオカメラ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", M: "#86122b", R: "#fc3342", a: "#122545",
    b: "#125195", c: "#178ada", d: "#54c4f7", n: "#9ceeff"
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
    const f=pulse(t,3,19,41,57),angle=Math.cos(Math.PI*f);
    // 後端のファインダーと角を丸めた筒
    block("S","B","D",10,5,15,8,9,"D");
    block("B","D","B",9,4,5,8,11,"S");
    panel("B",2,10,4,8,.5);
    poly("D",3,16,20,8,45,17,52,24,52,45,36,55,31,55,5,42,3,39);
    poly("B",4,18,20,10,44,18,50,24,35,31,33,53,5,39);
    poly("S",5,16,19,9,45,18,47,20,32,27,8,20);
    line("A",2,9,16,19,20);
    panel("D",8,21,26,18,.5);
    panel("B",10,24,22,12,.5);
    panel("S",12,25,17,7,.5);
    rect("M",4,24,3,5);
    block("A","S","B",25,8,10,8,5,"B");
    // 鏡筒と奥行きのある青いレンズ
    for(let i=14;i>=0;i--)oval(i>=13?"D":i>=10?"B":i===9?"K":i===8?"S":"D",51-i,36-i*.5,11.5,15.4,-.43);
    arc("S",2,51,36,10.5,14,2.17,4.26,-.43);
    arc("B",1,51,36,10.5,14,4.1,6.4,-.43);
    oval("K",51,36,8.8,12.7,-.44);
    oval("a",52,36,7.7,10.4,-.44);
    ball("abccd",53,36,5.85,8.35,-.45);
    oval("n",52,32,2.55,3.3,-.4);
    rect("W",51,30,2,3);
    line("d",1,54,41,56,38);
    // 右の軸を支点に液晶を手前に開く
    const w=Math.max(2,Math.round(24*Math.abs(angle)));
    for(let i=0;i<w;i++){
      const x=32-i,y=28+Math.round(f-i*angle*.5);
      rect("K",x,y,1,19);
      if(w<4||i===w-1)continue;
      rect("B",x,y+1,1,16);
      dot("A",x,y+1);
      if(i>w-3||i<2)continue;
      for(let j=3;j<=15;j++){
        const k=(w-1-i)/w*24+j;
        const color=angle>0?(j===4||j===12?"D":j===8&&i>7&&i<w-7?"A":"B"):k<12?"n":k<17?"d":k<21?"c":k<25?"b":"a";
        dot(color,x,y+j);
      }
    }
    if(f>.8){
      oval("R",33,25,2.35);
      dot("W",32,24);
      if(t>19&&t<37){
        const x=12+t-20;
        panel("W",x,36+Math.round((32-x)*.5),2,1);
      }
    }
    rect("D",30,29,5,15);
    rect("S",31,30,3,11);
    rect("A",32,31,1,7);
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
return camcorder_iso;
},
function(){
const remotecontrol_iso = (() => {
  // リモコン　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", M: "#86122b", E: "#c21734", R: "#fc3342"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const red=pulse(t,4,7,10,14);
    const ok=pulse(t,22,24,27,30)+pulse(t,31,34,35,39);
    const outline=[7,14,10,11,29,2,35,3,38,7,57,45,56,50,35,60,29,59,26,56,7,18];
    for(let h=4;h>=0;h--)poly(h>3?"D":h>=2?"B":h===1?"S":"D",...outline.map((v,i)=>i%2?v+h:v-h*.4));
    poly("B",9,15,29,4,34,4,55,46,54,49,33,59,28,56);
    poly("D",10,16,30,6,33,6,53,46,52,48,33,57,30,55);
    line("S",1,9,14,28,5);
    poly("B",6,17,25,56,26,60,6,22);
    panel("B",26,12,7,2);
    panel("B",28,16,7,2);
    if(red>.5||ok>.5)panel("R",19,9,4,1);
    const r=Math.round(2*red);
    oval("K",18,17,5.05,4.55);
    disk("E","M",18,15+r,4.05,3.5-red*.5,3-r);
    ball("MERRW",18,15+r,3.7,3.35-red*.5);
    line("W",1,16,14+r,18,13+r);
    // 環状の方向キーと中央の銀色のボタン
    disk("S","K",29,27,10.2,8.8,3);
    oval("B",29,27,9.5,8.15);
    oval("D",29,27,8.8,7.45);
    for(const [x,y] of [[25,21],[36,24],[33,33],[22,30]]){
      oval("S",x,y,1.6,1.3);
      dot("C",x,y-1);
    }
    const k=Math.round(2*ok);
    oval("K",29,27,6.5,5.5);
    ball("BSACW",29,26+k,5.5-.8*ok,5-1.15*ok);
    rect("W",28,24+k,2,1);
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      const x=28+7*i+j*2.6,y=43-3.5*i+j*5;
      disk("B","K",x,y,2.95,1.85,1,-.19);
      line("A",1,x-1,y,x+1,y-1);
    }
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
return remotecontrol_iso;
},
function(){
const dialphone_iso = (() => {
  // ダイヤル式電話機　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", D: "#453049", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffffb", M: "#9b1136", E: "#cd1737", R: "#fa3745",
    P: "#ff7371", j: "#671228"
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
    const f=t<17?pulse(t,3,16,20,24):Math.min(1,Math.max(0,Math.ceil((44-t)/3)/8));
    // 受話器の巻きコード
    curve("D",6,12,22,-1,29,-1,53,19,52);
    for(let j=0;j<8;j++){
      const u=j/7,x=5+17*(u-.4)**2,y=28+22*u;
      oval("K",x,y,4.3,2.5,.2-u*.6);
      oval("D",x,y,3.35,1.75,.2-u*.6);
      line("B",1,x-2,y-1,x+1,y-1);
    }
    poly("j",9,27,40,11,49,14,61,32,62,43,59,48,33,60,25,60,11,55,8,50);
    poly("M",9,27,40,11,49,14,61,32,61,42,57,46,31,59,25,59,11,52,8,48);
    poly("E",11,26,41,10,49,15,60,32,59,40,30,55,24,54,10,47);
    poly("R",11,25,39,10,48,14,59,33,58,37,30,51,22,50,11,44);
    line("P",3,12,30,13,42,21,47);
    line("W",2,12,32,13,39);
    // 白い回転盤。戻すときだけ三コマごとに段をつける
    disk("B","M",36,35,16.45,12.6,4,-.31);
    disk("W","B",36,34,16.2,12.6,3,-.31);
    arc("C",2,36,34,15,11.7,-.1,2.8,-.31);
    oval("D",36,34,8.5,6.6,-.31);
    ball("MERP",36,34,7.1,5.65,-.31);
    for(let i=0;i<10;i++){
      const theta=Math.PI*(i/6+.33+f*.86);
      const u=12*Math.cos(theta),v=9.3*Math.sin(theta)-u*.31;
      oval("S",36+u,34+v,2.3,2.05,-.3);
      oval("j",36+u,33.5+v,1.8,1.55,-.3);
    }
    panel("B",45,33,9,3);
    panel("W",45,33,8,1);
    // 受話器の両端は本体に載せる
    for(const [x,y] of [[15,24],[45,9]]){
      disk("R","j",x,y,9,6.1,5,-.22);
      disk("P","M",x,y-2,9.1,6.15,5,-.22);
    }
    tube("MERRP",12,20,6,16,16,7.5,22,12,6.9,38,5,6.2,45,5,7.3,50,7,6.45);
    line("P",3,10,17,17,13,36,4,43,2,48,3);
    line("W",2,12,16,16,13,23,10);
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
return dialphone_iso;
},
function(){
const handmic_iso = (() => {
  // ハンドマイク　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", L: "#adec55"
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
    const up=Math.round(4*pulse(t,4,9,32,37));
    // 柄の中心を右上へ向け、グリルに向けて太くする
    tube("DDBBBS",8,47,6.05,35,31,9.45);
    oval("D",7,47,5.6,6.3,.45);
    oval("B",7,47,4.35,5,.45);
    line("S",1,5,45,9,49);
    line("S",2,7,41,29,27);
    line("A",1,9,39,23,30);
    oval("D",32,32,7.4,10.1,.5);
    arc("S",2,32,32,7,10,1.45,4.12,.5);
    arc("B",3,34,31,6.65,10,1.5,4.36,.5);
    line("K",6,16,44,24,39);
    line("B",3,15,44,23,39);
    line("S",5,16+up,44-up*.65,19+up,42-up*.65);
    line("L",1,15+up,43-up*.65,17+up,42-up*.65);
    // 銀の網の織りと一筋の反射
    for(let u=-16;u<=16;u++)for(let v=-16;v<=16;v++){
      const r=(u/16.35)**2+(v/16.2)**2;
      if(r>1)continue;
      const light=Math.sqrt(1-r)*.7-u*.027-v*.035;
      const cross=(u+v)%4===0||(u-v)%4===0;
      let c=light>.99?(cross?"A":"W"):light>.58?(cross?"S":"C"):light>.29?(cross?"B":"A"):light>-.05?(cross?"B":"S"):(cross?"D":"B");
      const d=u+Math.round(v/2)+42-2*(t-10)-20;
      if(t>10&&t<31&&d>=0&&d<=2&&c!=="D")c=d===2?"C":"W";
      dot(c,46+u,23+v);
    }
    // 球面に沿う黒い帯
    curve("D",5,34,12,28,26,46,42,57,35);
    curve("B",3,34,12,30,25,46,40,58,34);
    curve("S",1,34,12,31,23,42,31);
    line("A",2,34,15,35,19);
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
return handmic_iso;
},
function(){
const drycell_iso = (() => {
  // 乾電池　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 5;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#171a36", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", H: "#78311a", J: "#b44b15", O: "#db7510",
    T: "#ef9516", G: "#ffbd19", Y: "#ffeb67", I: "#fff0a1", F: "#fff8cd",
    a: "#1e2a54", b: "#254180", c: "#2653a3", d: "#4778c9", n: "#9ccaff"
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
    const roll=Math.round(2*Math.sin(a));
    const dx=roll,dy=roll;
    // 軸の両端に銀の縁と金の肩を持つ円筒
    for(let u=0;u<=36;u++){
      const x=13+u+dx,y=45-.5*u+dy;
      const r=u===0||u===36?10.4:11.8;
      for(let j=Math.ceil(x-r);j<=x+r;j++){
        const v=(j-x)/r,span=Math.sqrt(1-v*v)*13.3,b=y+(j-x)*.5;
        for(let k=Math.ceil(b-span);k<=b+span;k++){
          const s=k-y+(j-x)*.5;
          const z=Math.min(6,Math.max(0,Math.floor((s+17)/5)));
          const metal=u<3,gold=u>=27;
          let c=(metal?"ACWASBB":gold?"YIGTOJH":"bcbaaDD")[z];
          const band=s+11-2*roll;
          if(band>=0&&band<(gold?4:5))c=metal?"W":gold?"F":band<1?"n":"d";
          if(u===3)c="B";
          if(u===26)c="D";
          dot(c,j,k);
        }
      }
    }
    const x=49+dx,y=27+dy;
    oval("J",x,y,11.6,13.35,.5);
    oval("G",x,y-1,10.75,12.75,.5);
    arc("I",2,x,y,10.8,12.7,2.9,5.5,.5);
    oval("O",x,y,8.45,10.25,.5);
    oval("T",x,y,7.95,9.6,.5);
    for(let i=0;i<=4;i++)oval(i===4?"A":"B",x+i,y-i*.5,5.95,6.95,.5);
    ball("BSACW",x+4,y-2,5.45,6.4,.5);
    line("W",2,x+1,y-6+roll,x+5,y-4+roll);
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
return drycell_iso;
},
function(){
const inkbottle_iso = (() => {
  // インク瓶　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", a: "#120f3e", b: "#2b3b9f", c: "#406ee2",
    g: "#151858"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const glass=[4,25,16,15,28,10,40,10,58,20,61,25,61,43,56,50,36,60,28,60,8,50,3,45];
    poly("B",...glass);
    poly("A",4,26,17,15,36,11,56,20,60,25,60,42,55,49,36,58,28,58,8,49,4,44);
    poly("C",5,25,17,16,29,12,39,12,55,21,58,26,36,38,26,38,7,29);
    poly("W",4,25,16,15,23,17,9,28,9,44,16,50,8,47,4,43);
    poly("S",12,26,29,17,38,17,54,25,56,42,52,46,34,55,28,55,9,45,9,30);
    poly("A",10,28,29,18,39,18,55,26,53,43,30,52,11,42);
    // 波打つ液面と二つのガラス面を分けて塗る
    for(let x=9;x<=55;x++){
      const e=Math.max(0,Math.abs(x-32)-3);
      const wave=Math.round(1.5*Math.sin(a+(x-4)/10)+.6*Math.cos(2*a-(x-4)/9));
      const back=21+Math.round(.43*e)+wave,lip=39-Math.round(.43*e)+wave;
      const base=55-Math.round(.51*e);
      for(let y=back;y<=base;y++){
        const c=y<back+2?"c":y<lip?"b":y===lip?"c":y>base-4?"a":x<29?"g":x<35?"b":"a";
        dot(c,x,y);
      }
    }
    line("S",2,57,29,57,42,54,46);
    line("C",2,53,40,53,43,49,45);
    line("W",2,50,44,52,43);
    line("C",1,12,49,28,57,35,57,50,50);
    line("W",3,12,36,12,28,20,21);
    line("C",1,15,32,15,29,20,24);
    line("A",1,9,26,19,18);
    line("W",2,42,17,52,22);
    // 黒いねじ蓋と細い溝
    disk("S","C",32,13,15,6.85,5);
    disk("B","D",32,7,18.8,7.8,10);
    for(let i=-16;i<=16;i+=4){
      const y=7+Math.round(7.8*Math.sqrt(1-(i/19)**2));
      rect("B",32+i,y,2,8);
    }
    oval("B",32,7,18.55,7.75);
    oval("D",32,7,14.9,5.6);
    arc("S",1,32,7,17.6,6.8,3.1,4.98);
    arc("A",1,32,7,16.8,6.6,3.6,4.28);
    if(t>25&&t<35)spark("W",19,31,Math.round(3*pulse(t,25,30,30,35)));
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
return inkbottle_iso;
},
function(){
const paperclip_iso = (() => {
  // クリップ　12fps・44コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", A: "#abc2df", C: "#daefff", W: "#fffef9"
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
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function draw(t,a) {
    const k=Math.round(3*(pulse(t,4,13,18,25)+.5*pulse(t,25,28,29,34)));
    // 一本の線材を外側から順に折り返す。
    const path=[28,7,10,19,6,24,4,30,4,36,7,43,12,48,19,51,26,52,32,51,38,48,56,36,60,30,60,24,57,20,51,16,45,15,40,16,19,29-k,17,32-k,18,36-k,21,38-k,26,39-k,30,38-k,43,30-k];
    function wire(c,w,h){line(c,w,...path.map((v,i)=>i%2?v+h:v));}
    wire("B",5,2);
    wire("A",5,0);
    wire("C",3,-.5);
    wire("W",1,-1.3);
    line("W",2,8,21,13,16,22,10);
    line("W",2,36,17.5,41,15,46,14);
    line("W",2,24,25-k,32,20-k*.6);
    line("W",2,31,49,37,46);
    line("W",2,20,37-k,25,38-k);
    oval("C",28,7,2.2,2.05,.5);
    oval("W",27,6,1.45,1.15);
    oval("C",43,30-k,2.15,1.9,.5);
    dot("W",43,29-k);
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
return paperclip_iso;
},
function(){
const stapler_plain_iso = (() => {
  // ホチキス　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 6;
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
    const f=Math.round(5*(pulse(t,7,12,15,24)+.14*pulse(t,25,27,27,31)))/5;
    const base=[3,32,16,28,59,49,61,50,61,52,49,58,44,58,4,38,2,36];
    for(let i=6;i>=0;i--)poly(i>3?"D":i?"a":"c",...base.map((n,j)=>j%2?n+i:n));
    line("d",2,4,34,44,54,48,54,58,49);
    line("n",1,13,34,34,44);
    block("W","S","A",47,43,9,10,2,"B");
    line("B",2,43,49,50,45.5);
    block("b","a","a",14,18,9,11,15,"b");
    // 支点からの距離に応じて針入れと押し手が共に閉じる
    function swing(h,...p){
      return p.map((n,i)=>i%2?n+h+Math.max(0,(p[i-1]-9)/48)*(20*f-6):n);
    }
    const metal=[7,19,15,14,56,24,57,28,47,33,8,24];
    for(let i=6;i>=0;i--)poly(i>4?"D":i?"B":"S",...swing(i,...metal));
    line("C",2,...swing(1,10,24,46,32,55,28));
    line("A",1,...swing(5,13,24,46,32,56,28));
    line("S",3,...swing(5,46,32,54,28));
    const cap=[2,13,4,10,14,5,20,5,50,12,58,17,61,21,60,24,47,30,39,29,3,20];
    for(let h=5;h>=0;h--)poly(h>=4?"a":h>=2?"b":"c",...swing(h,...cap));
    poly("d",...swing(0,3,13,15,6,21,6,49,13,55,17,18,11,8,15,4,19));
    line("n",3,...swing(0,5,14,15,8,21,8,46,13));
    line("W",2,...swing(0,8,12,15,9,20,9,29,11));
    line("b",1,...swing(0,6,20,44,29,50,28));
    oval("D",10,25,6.3,6.5,.35);
    ball("BSACW",10,25,5.2,5.45,.28);
    line("D",1,7,24,13,27);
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
return stapler_plain_iso;
},
function(){
const gluestick_iso = (() => {
  // スティックのり　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 10, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", D: "#35314b", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffeff", H: "#78311a", J: "#b44b15", O: "#db7510",
    T: "#ef9516", G: "#ffbd19", Y: "#ffeb67", I: "#fff0a1", a: "#183783",
    b: "#1957b7"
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
    const f=pulse(t,4,20,29,47),lift=Math.round(f*4),turns=Math.round(f*12);
    // 紺色のねじり台。円周の奥へ回り込むほど溝が細くなる。
    disk("B","D",31,45,15.5,6.6,9);
    for(let i=-14;i<=14;i++){
      const v=i/14.8,phi=Math.asin(v),h=Math.round(6.5*Math.cos(phi));
      const k=(Math.round(15*phi)+52-turns)%4;
      const c=k===0?"K":k===1?"a":i<0?"b":"B";
      rect(c,31+i,46+h,1,7);
      if(k===2)dot("S",31+i,46+h);
    }
    // 黄の筒の中央だけ白い帯
    disk("T","J",31,17,17.6,7.8,30);
    for(let i=-17;i<=17;i++){
      const v=Math.sqrt(1-(i/17.6)**2),y=17+Math.round(7.7*v);
      const col=i<-15?"T":i<-12?"Y":i<-9?"W":i<-4?"Y":i<6?"G":i<12?"T":i<16?"O":"J";
      rect(col,31+i,y,1,28);
      rect("O",31+i,y+5,1,1);
      rect(i< -14?"A":i< -8?"W":i<9?"C":i<15?"A":"S",31+i,y+10,1,12);
    }
    arc("T",2,31,45,17,7.55,.2,3);
    arc("Y",1,31,45,17,7.55,1.65,2.88);
    disk("I","O",31,16,17.9,7.9,3);
    arc("G",2,31,17,17,7.8,.23,2.79);
    // 白い芯の天面をせり上げる
    disk("C","A",31,10-lift,13.65,6.45,7+lift);
    for(let i=-13;i<=13;i++){
      const h=Math.round(6.4*Math.sqrt(1-(i/13.65)**2));
      rect(i<-10?"A":i<1?"W":i<9?"C":"A",31+i,10-lift+h,1,7+lift);
    }
    oval("W",31,9-lift,13.55,6.1);
    arc("C",1,31,9-lift,12.85,5.7,.56,2.44);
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
return gluestick_iso;
},
function(){
const utilityknife_iso = (() => {
  // カッターナイフ　12fps・50コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 13;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffeff", J: "#b44b15", T: "#ef9516", G: "#ffbd19",
    Y: "#ffeb67", F: "#fff8cd"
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
  function block(top,left,right,x,y,a,b,h,edge) {
    const u=x+a,v=y+a/2,l=x-b,k=y+b/2,f=x+a-b,g=y+(a+b)/2;
    poly(left,l,k,f,g,f,g+h,l,k+h);
    poly(right,f,g,u,v,u,v+h,f,g+h);
    poly(top,x,y,u,v,f,g,l,k);
    if(edge) line(edge,1,l,k,f,g,u,v,f,g,f,g+h);
  }
  function draw(t,a) {
    const f=pulse(t,3,6,35,38)+pulse(t,11,14,27,30);
    const k=Math.round(3*f),slide=Math.round(k*1.35);
    function metal(c,...p){poly(c,...p.map((n,i)=>n+(i%2?-slide*.5:slide)));}
    function seam(c,w,...p){line(c,w,...p.map((n,i)=>n+(i%2?-slide*.5:slide)));}
    // 刃先と折り線
    metal("B",23,27,55,11,53,23,32,34);
    metal("A",23,26,55,10,52,22,32,32);
    metal("C",23,26,55,10,49,20,30,30);
    seam("W",2,33,24,53,14);
    for(let i=0;i<3;i++)seam("S",1,36+6*i,20-3*i,38+6*i,28-3*i);
    if(t>=14&&t<24){
      const x=40+t-14;
      seam("W",2,x,36-x*.5,x+3,34.5-x*.5);
    }
    // 尾栓と黄色の外装
    block("S","B","D",34,18,14,33,9,"B");
    block("G","T","J",32,19,14,28,9,"T");
    line("Y",2,6,33,32,20,43,25.5);
    line("F",1,8,32,25,23.5);
    panel("T",18,40,28,6);
    panel("G",18,40,28,3);
    panel("Y",18,40,23,1);
    block("B","D","D",6,32,14,5,9,"B");
    panel("S",4,39,8,2,.5);
    block("A","B","S",35,17,14,4,7,"B");
    line("C",1,32,18,45,24.5);
    panel("G",32,24,11,4,.5);
    poly("J",12,34,32,24,38,27,18,37);
    poly("D",14,34,32,25,36,27,18,36);
    // 刃と連動する背のスライダー
    const x=15+slide,y=27-slide*.5;
    block("B","D","K",x,y,11,6,5,"D");
    line("A",2,x-4,y+2,x+5,y+6.5);
    line("S",1,x,y,x+10,y+5);
  }
  return function(frame = 0) {
    const t = frame % 50;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/50);
    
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
return utilityknife_iso;
}
]);
