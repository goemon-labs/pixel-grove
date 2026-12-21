window.pixelBatch("1411-iso",[
function(){
const testtube_iso = (() => {
  // 試験管　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", B: "#526291", S: "#7994c5", A: "#9ecbf4", C: "#dbf3ff",
    W: "#fffffc", Y: "#c8ff96", V: "#0a4533", N: "#0b753c", U: "#0faf4a",
    L: "#80f36b", b: "#0b61bb", d: "#39d9ff", n: "#9af5ff"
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
    tube("BSAnCC",15,47,12.7,42,18,12.7);
    line("S",2,23,55,55,21);
    line("A",1,24,52,54,20);
    const level=31+Math.round(Math.sin(a));
    // 筒内の水面と底の丸み
    for(let y=23;y<=56;y++) for(let x=6;x<46;x++){
      const u=(x-15)*.685+(y-47)*.729,v=(x-15)*.729-(y-47)*.685;
      if(u*u+Math.min(v,0)**2>89)continue;
      const w=(x-30)/11;
      const h=3.8*Math.sqrt(Math.max(0,1-w*w)),d=y-level-Math.round(1.2*Math.sin(a*2+x*.43));
      if(d < -h)continue;
      const c=v< -6||u>6?"N":u< -3?"L":"U";
      dot(d<=h ? d>h-1.25||d<1-h?"Y":"L" : c,x,y);
    }
    for(const [delay,x,y] of [[0,13,48],[10,16,46],[17,22,43]]){
      const age=(t+delay)%24,h=y-Math.round(age*.76);
      if(h<=level+1||age>17)continue;
      const u=x+Math.round(age*.5+Math.sin(age*.33));
      oval("V",u,h,age<3?1.45:2.5);
      oval("L",u,h,1.35);
      dot("W",u,h-1);
    }
    arc("C",2,15,47,11,11,.98,3.14);
    line("W",3,8,45,32,19);
    line("C",2,21,51,32,39);
    line("W",1,13,53,16,54);
    disk("B","B",46,14,14.15,8.7,1,.63);
    disk("W","S",48,11,14.15,8.7,2,.63);
    oval("b",48,11,10.9,5.5,.63);
    oval("d",49,13,9.6,3.8,.63);
    line("n",2,43,10,51,15);
    arc("W",1,48,11,11,5.6,.07,2.4,.63);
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
return testtube_iso;
},
function(){
const conicalflask_iso = (() => {
  // 三角フラスコ　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", B: "#526291", S: "#7994c5", A: "#9ecbf4", C: "#dbf3ff",
    W: "#fffffc", n: "#9af5ff", f: "#46146e", g: "#7a20c9", h: "#ac4cfd",
    i: "#de9cff", u: "#ffddff"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    disk("A","B",32,51,27.5,10.15,2);
    oval("C",31,50,26.2,10.45);
    // 円錐面から首まで、ガラスの両側に厚みを取る
    poly("S",23,7,41,7,41,22,59,50,5,50,23,22);
    poly("A",23,7,38,7,38,22,55,50,7,50,23,22);
    poly("n",26,7,35,7,35,22,51,50,10,50,26,22);
    poly("C",27,9,31,9,31,22,24,36,17,39,27,22);
    line("B",1,41,22,57,48);
    for(let y=23;y<60;y++)for(let x=9;x<=55;x++){
      const u=x-32,b=Math.sqrt(Math.max(0,1-(u/22.8)**2));
      if(Math.abs(u)>22.8||y>50+b*8.4||Math.abs(u)>22.8-.58*(50-y))continue;
      const wave=u*.26*Math.sin(2*a)+1.4*Math.cos(.23*x+2*a);
      const d=y-37-Math.round(wave),h=5.6*Math.sqrt(Math.max(0,1-(u/15)**2));
      if(d< -h)continue;
      dot(d<=h?(d<h-1.4&&d>1-h?"i":"u"):y>48+b*8||u>17?"f":u>4?"g":"h",x,y);
    }
    for(const [side,delay] of [[1,0],[-1,13]]){
      const fall=(t+delay)%26;
      if(fall<5||fall>17)continue;
      const y=27+Math.round((fall-5)*.83),x=32+side*Math.round(6+(y-23)*.55);
      oval("g",x,y,1.55,2.1);
      line("i",1,x-1,y-1,x,y-2);
    }
    line("W",3,26,11,26,22,18,34);
    line("W",2,15,40,11,47,11,50,13,52);
    line("i",2,19,54,23,55);
    line("C",1,39,20,40,23,45,31);
    line("i",1,51,45,53,50);
    arc("W",1,32,50,24,9.45,.96,2.29);
    disk("B","B",32,7,12.55,5.75,3);
    disk("W","A",32,6,12.55,5.45,2);
    oval("B",32,6,8.8,3.35);
    oval("S",32,7,8.2,2.38);
    oval("n",31,8,6.7,1.25);
    arc("C",1,32,6,12,5,0,2.45);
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
return conicalflask_iso;
},
function(){
const beaker_iso = (() => {
  // ビーカー　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", B: "#526291", S: "#7994c5", A: "#9ecbf4", C: "#dbf3ff",
    W: "#fffffc", b: "#0b61bb", c: "#1095ee", d: "#39d9ff", n: "#9af5ff"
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
    disk("A","B",29,49,24.45,10.4,3);
    disk("n","S",29,12,24.45,10.4,37);
    arc("C",2,29,48,23,10,.4,2.85);
    panel("C",7,14,5,34,.5);
    panel("A",44,18,6,31,-.5);
    rect("B",51,15,1,33);
    const level=32-Math.round(2*Math.sin(a));
    disk("d","b",29,level,20.45,8,48-level);
    disk("n","c",26,level,17,7.7,47-level);
    disk("n","d",19,level,8.4,6.9,45-level);
    oval("b",29,level,20.6,8.2);
    oval("n",29,level-.9,20.3,7.95);
    arc("W",1,29,level,19.5,7,.25,2.8);
    const p=(t%27)/27;
    if(p>.1&&p<.93){
      arc("d",1,28,level-1,p*16,p*6,Math.PI,2*Math.PI);
      arc("W",1,28,level-1,p*16,p*6,0,Math.PI);
    }
    // 向かって右側の目盛り
    for(let j=0;j<6;j++){
      const l=j%2?6:10;
      panel("B",45-l,24+j*5,l,2,-.32);
      panel("W",45-l,24+j*5,l,1,-.32);
    }
    line("W",2,14,19,14,38);
    line("C",1,10,25,10,45);
    line("W",2,14,44,14,48,17,50);
    arc("W",1,29,49,22,9,1.43,2.38);
    disk("C","A",29,11,25.8,10.8,3);
    poly("A",45,6,62,11,61,15,49,21,43,17);
    poly("W",44,5,62,11,49,18,39,16);
    oval("S",29,11,21.5,8.7);
    poly("S",43,7,57,11,43,16);
    oval("A",29,13,20.7,6.7);
    poly("A",44,10,55,12,44,16);
    arc("W",2,29,11,24,10,2.35,4.55);
    arc("W",1,29,11,23,10,.7,2.4);
    line("C",1,47,17,57,12);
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
return beaker_iso;
},
function(){
const microscope_iso = (() => {
  // 顕微鏡　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 10, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", R: "#f43c49", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", a: "#183783", c: "#128fea"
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
    const f=pulse(t,4,17,22,35)+.5*pulse(t,34,40,44,51);
    const y=Math.round(f*3),angle=f*4-2.6;
    // 底板と照明
    block("S","D","D",25,33,31,17,2);
    block("C","A","S",25,30,31,17,4,"W");
    poly("A",14,38,25,33,53,47,42,52);
    disk("B","D",40,47,10.55,5,3);
    disk("S","a",40,46,8.3,3.6,2);
    oval(f<.3?"c":f<.75?"G":"Y",40,46,6.65,2.6);
    if(f>.55){
      oval("Y",40,45,5.4,2.5);
      oval("W",39,45,3.6,1.42);
      line("I",1,38,48,43,48);
    }
    // 後ろの弓とステージ
    curve("D",14,20,45,-2,24,16,8,30,15);
    curve("S",12,19,44,0,24,15,8,30,14);
    curve("A",8,16,44,-3,24,16,8,27,13);
    curve("W",2,12,42,-4,20,15,9,23,11);
    block("B","D","K",33,26,20,14,2);
    block("S","B","D",33,24,20,14,2,"A");
    poly("B",32,26,49,34,40,39,23,31);
    oval(f>.86?"W":"a",36,34,5.9,2.55);
    // 鏡筒、接眼部と対物レンズ
    tube("DBSACC",27,18+y,9.6,45,10+y,7.3);
    line("W",3,26,12+y,38,7+y);
    line("B",3,36,6+y,47,17+y);
    tube("KDBS",44,9+y,7,50,5+y,6.65);
    oval("K",50,5+y,7.8,4.5,.57);
    oval("B",50,5+y,6.55,2.4,.57);
    line("C",1,46,2+y,50,4+y);
    tube("DSAW",37,19+y,4.7,44,24+y,3.6);
    line("R",2,39,25+y,44,20+y);
    disk("S","D",31,18+y,11,4.85,5);
    disk("C","S",32,21+y,5.9,2.83,8);
    rect("A",28,22+y,5,7);
    rect("W",29,23+y,2,5);
    disk("D","K",32,29+y,5.9,2.4,1);
    arc("G",2,32,25+y,5.5,2.4,0,3.14);
    block("A","B","D",21,10,12,8,7,"C");
    oval("K",17,22,9.8,10.25,.25);
    ball("DBSAC",16,21,9.45,9.65,.25);
    oval("a",15,22,7.2,7.6,.25);
    oval("c",15,21,5.3,5.5,.25);
    line("C",2,15,21,15+4*Math.cos(angle),21+4*Math.sin(angle));
    dot("W",15,21);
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
return microscope_iso;
},
function(){
const balance_iso = (() => {
  // 天秤　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", M: "#7e1933", E: "#bf1c39", R: "#f43c49", P: "#ff8980",
    H: "#78311a", J: "#b44b15", O: "#db7510", T: "#ef9516", G: "#ffbd19",
    Y: "#ffeb67", F: "#fff8cd"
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
    const tilt=Math.round(6*Math.sin(a*2)*(1-t/72)**1.18);
    disk("G","H",32,50,15.8,6.9,4);
    arc("J",2,32,52,15,6,.8,2.9);
    arc("F",1,32,50,15,6.6,1,3.2);
    disk("O","J",32,48,11.8,5.7,3);
    ball("HJOTGY",32,47,10.6,7);
    tube("HJOTGYF",32,12,3.5,32,43,4.6);
    disk("G","J",32,39,6.6,3,3);
    arc("F",1,32,39,6,3,1.4,3);
    ball("HJOGYF",32,6,6.4,6.4);
    oval("F",30,3,1.55,1.35);
    // 遠い皿から手前の皿へ
    for(const side of [1,-1]){
      const x=32+side*19,y=18+side*(tilt-8),h=y+19;
      for(const dx of [-9,9]){
        line("H",2,x,y,x+dx,h+1);
        line("G",1,x,y,x+dx,h);
      }
      for(let i=0;i<=8;i++){
        const r=Math.round(Math.sqrt(1-(i/9)**2)*11.5);
        line("H",1,x-r,h+i,x+r,h+i);
        if(i<8)line(i<6?"O":"J",1,x-r+1,h+i,x+r-2,h+i);
      }
      oval("H",x,h,12.1,5.35);
      disk("Y","J",x,h,11.5,4.84,2);
      oval("O",x,h,9.45,3.4);
      oval("G",x+1,h+1,7.9,2.35);
      arc("F",1,x,h,11,4.7,1,3.42);
      line("Y",2,x-7,h+4,x-4,h+6);
      // 横棒の端と吊り輪
      curve("H",6,32,15,x+side,2+side*(tilt-8),x,y);
      curve("G",4,32,14,x+side,1+side*(tilt-8),x,y-1);
      curve("F",1,32,12,x+side,side*(tilt-8)-1,x,y-2);
      ball("HJOGYF",x,y,3.9,3.95);
    }
    disk("O","H",32,11,7.7,4.85,6);
    ball("HJOTGYF",32,14,7.55,7.75);
    ball("MERP",33,15,4.85,5.12);
    line("F",2,31,14,33,12);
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
return balance_iso;
},
function(){
const atom_iso = (() => {
  // 原子　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", W: "#fffef9", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    H: "#733828", J: "#aa5128", G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce",
    a: "#153b84", c: "#1095ee", d: "#39d9ff", n: "#9af5ff"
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
    const orbit=(i,u)=>{
      const s=i*Math.PI/3-.18,v=25.8*Math.cos(u),z=11.7*Math.sin(u);
      return [32+v*Math.cos(s)-z*Math.sin(s),32+v*Math.sin(s)+z*Math.cos(s),z];
    };
    function rings(front){
      for(let i=0;i<3;i++){
        const path=[];
        for(let j=0;j<=54;j++){
          const [x,y]=orbit(i,(front?0:Math.PI)+j*Math.PI/54);
          path.push(x,y);
        }
        line("a",3,...path);
        line(front?"d":"c",2,...path);
        line(front?"n":"d",1,...path);
      }
    }
    function electrons(front){
      for(let i=0;i<3;i++){
        const [x,y,z]=orbit(i,a+i*2.2);
        if((z>=0)!==front)continue;
        const r=4.55+z*.045;
        oval("K",x,y,r+.83);
        ball("aacdd",x,y,r);
        line("W",2,x-2,y-2,x,y-3);
      }
    }
    rings(false);
    electrons(false);
    for(const [x,y,red] of [[36,27,0],[27,28,1],[36,36,1],[28,36,0]]){
      oval(red?"M":"H",x,y,7.6,7.35);
      ball(red?"MMRRP":"HJGGY",x,y-.5,6.7,6.2);
      line(red?"W":"F",2,x-3,y-3,x-1,y-4);
    }
    rings(true);
    electrons(true);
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
return atom_iso;
},
function(){
const dna_iso = (() => {
  // DNA　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#424560", S: "#6b769b", C: "#dcf1ff", W: "#fffef9",
    M: "#86122b", E: "#c21734", R: "#fc3342", P: "#ff8478", a: "#122545",
    b: "#125195", c: "#178ada", d: "#54c4f7"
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
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function draw(t,a) {
    // 深さを持つ二重らせん。奥へ回る部分では明度を落とす
    const links=[],bars=[];
    for(let i=0;i<=138;i++){
      const y=i/3,theta=a+y*Math.PI/15;
      const x=Math.cos(theta)*15,z=Math.sin(theta);
      for(const sign of [-1,1]){
        links.push({x:32+sign*x,y:8+y+sign*z*3.35,z:sign*z,red:sign===1});
      }
      if(y%5===3&&Math.abs(x)>3)bars.push([32-x,8+y-z*3.35,32+x,8+y+z*3.35]);
    }
    for(const front of [false,true]){
      if(front)for(const [u,v,w,h] of bars){
        line("K",5,u,v,w,h);
        line("S",3,u,v,w,h);
        line("C",1,u,v-1,w,h-1);
      }
      const side=links.filter(p=>(p.z>0)===front);
      for(let layer=0;layer<4;layer++){
        for(const {x,y,z,red} of side){
          const ramp=red?(front?"KMRP":"KMER"):(front?"Kacd":"Kabc");
          const r=[4.8,4.05,3.05,1.55][layer];
          const d=[0,0,.72,1.65][layer];
          oval(layer===3&&z>.86?"W":ramp[layer],x-d*.5,y-d*.85,r);
        }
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
return dna_iso;
},
function(){
const bacterium_iso = (() => {
  // 細菌　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", W: "#fffefd", Y: "#f1fb80", V: "#12482e", N: "#18733a",
    U: "#39ad32", L: "#91df38"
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
  function draw(t,a) {
    const dy=Math.round(Math.sin(a));
    const p=(u,v)=>[36+.835*u+.55*v,29+dy-.55*u+.835*v];
    for(let i=0;i<14;i++){
      const b=i*Math.PI/7;
      const [x,y]=p(22*Math.cos(b),12*Math.sin(b));
      const angle=b-.58+.4*Math.sin(2*a-i*1.15);
      const u=x+Math.round(6.8*Math.cos(angle)),v=y+Math.round(6.8*Math.sin(angle));
      line("U",2,x,y,u,v);
      dot("L",u,v);
    }
    const tail=[];
    for(let i=0;i<=20;i++){
      tail.push(21-Math.round(i*.79+Math.sin(a*2-i*.38)*i*.116),39+dy+Math.round(i*.82+i*.17*Math.sin(2*a-i*.4)));
    }
    line("N",3,...tail);
    line("L",2,...tail);
    // 両端の丸い細胞膜と内部の糸
    tube("VVNUULL",...p(-11,0),13.1,...p(11,0),13.1);
    tube("NUULLY",...p(-11,-1),10,...p(11,-1),10);
    line("Y",2,...p(-11,-8),...p(9,-8));
    line("W",1,...p(-7,-9),...p(3,-9));
    curve("N",2,...p(-14,1),...p(-9,-9),...p(0,10),...p(3,1));
    curve("U",2,...p(3,1),...p(3,-8),...p(13,6),...p(15,-2));
    curve("N",2,...p(-7,3),...p(-2,8),...p(4,-6),...p(9,-2));
    for(const [u,v] of [[-13,4],[-5,-4],[3,5],[11,-5],[14,2],[-17,-3]]){
      oval("N",...p(u,v),1.85);
      oval("L",...p(u,v-.6),1.35);
      dot("Y",...p(u-.5,v-1));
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
return bacterium_iso;
},
function(){
const planet_iso = (() => {
  // 環のある惑星　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 7, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#78311a", J: "#b44b15", O: "#db7510",
    T: "#dc7027", G: "#f7a038", Y: "#ffeb67", I: "#ffd977", F: "#fff3bb"
  };
  const ink = new Array(size*size);
  function spark(c,x,y,r) {
    line(c,1,x-r,y,x+r,y);
    line(c,1,x,y-r,x,y+r);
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
    const ring=(front)=>{
      const s=front?0:Math.PI;
      for(const [r,h,w,c] of [[27,10,6,"H"],[27,10,5,"O"],[27,9,4,"I"],[29,10,2,"Y"],[26,9,1,"F"]]){
        const e=front?.22:0;
        arc(c,w,32,32,r,h,s-e,s+Math.PI+e,-.48);
      }
    };
    ring(false);
    oval("K",32,32,20.65);
    for(let v=-19;v<=19;v++)for(let u=-19;u<=19;u++){
      const d=19.65**2-u*u-v*v;
      if(d<0)continue;
      const z=Math.sqrt(d),lon=Math.atan2(u-.48*v,z)-a,h=v+.48*u+.24*z;
      const stripe=Math.floor(h+1.4*Math.sin(3*lon+h*.1)+44)%11;
      const light=z*.71-u*.44-v*.52;
      let ramp=stripe<3?"HJTOG":stripe>8||stripe===8&&Math.sin(lon*4)>.1?"JTGIF":"JOGGI";
      if(h>9&&h<12)ramp="HHJOT";
      const idx=light<0?0:light<5?1:light<11?2:light<15?3:4;
      dot(ramp[idx],32+u,32+v);
    }
    arc("F",2,32,32,17,17,3.42,4.14);
    line("W",2,18,26,20,23,23,21);
    dot("W",25,20);
    ring(true);
    const phase=t%36/36;
    if(phase>.1&&phase<.85){
      const b=(1-phase)*Math.PI,x=27*Math.cos(b);
      spark("W",32+x,32-.48*x+9*Math.sin(b),phase>.4&&phase<.58?2:1);
    }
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
return planet_iso;
},
function(){
const fullmoon_iso = (() => {
  // 満月　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 7, oy = 7;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", H: "#ae5126", O: "#e88431", G: "#f6ad3b",
    Y: "#ffe884", I: "#ffd564", F: "#fff7bc"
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
  function draw(t,a) {
    for(let y=-29;y<=29;y++)for(let x=-29;x<=29;x++){
      const d=Math.hypot(x,y);
      if(d>29.8)continue;
      const v=Math.cos(Math.atan2(y,x)-a+2.42);
      const edge=Math.sqrt(29.8**2-d*d)*.62-.38*x-.6*y+1.28*Math.sin(.62*y+.21*x)+.72*Math.cos(y*.41-.5*x);
      let c=edge< -13?"H":edge< -6?"O":edge<1?"G":edge<9?"I":edge<21?"Y":edge<26?"F":"W";
      if(d>25.5&&v>.1)c=v>.88?"W":v>.56?"F":"Y";
      else if(d>24.8&&v>.88)c="W";
      dot(c,32+x,32+y);
    }
    // 凹んだ内壁の影と、手前側に出る細い縁
    for(const [x,y,r,h,s] of [[17,24,6,4.8,-.45],[29,13,4,2.5,0],[40,20,2.6,2,.34],[27,34,4.6,4.25,-.31],[47,30,4,5.6,.12],[41,43,7,5.8,-.44],[25,49,5.3,2.75,.3],[11,33,2,3,.1],[19,41,2.2,2,-.35],[34,24,1.8,1.6,0],[36,52,2.25,1.5,-.16]]){
      const dark=x+y>73;
      oval(dark?"I":"F",x,y+.5,r+.9,h+.95,s);
      oval(dark?"O":"G",x,y-.4,r,h,s);
      oval(dark?"G":"I",x+.55,y+.55,r*.76,h*.74,s);
      if(r>=4)arc(dark?"I":"Y",1,x,y,r*.75,h*.8,.33,1.82,s);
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
return fullmoon_iso;
}
]);
