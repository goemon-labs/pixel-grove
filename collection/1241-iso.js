window.pixelBatch("1241-iso",[
function(){
const saltshaker_iso = (() => {
  // 塩入れ　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", X: "#8fbce483"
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
    const sway=y=>Math.round(4*Math.sin(a)*(55-y)/54);
    const cap=32+sway(12);
    function facet(c,...p){
      poly(c,...p.map((v,i)=>i%2?v:v+sway(p[i+1])));
    }
    // ガラスの底と、肩から底に延びる面
    disk("A","B",32,48,18.8,9.3,4);
    facet("S",19,15,44,15,51,28,51,49,47,54,36,59,27,59,15,53,13,49,13,28);
    facet("A",19,16,44,16,49,27,49,48,46,52,35,57,28,57,16,51,15,28);
    facet("X",20,15,42,16,47,29,47,49,36,54,27,53,17,49,17,28);
    facet("C",16,28,21,19,30,20,24,29,24,51,16,48);
    facet("W",21,26,25,21,28,21,24,26);
    facet("B",44,19,50,28,51,48,49,51,48,29);
    // 塩は容器の傾きにやや遅れて動く
    for(let i=-15;i<=15;i++){
      const h=31+Math.round(i*.26*Math.sin(a-.85)+Math.abs(i+.5)*.12);
      const z=53-Math.floor(Math.max(0,Math.abs(i)-4)*.5);
      for(let y=h;y<=z;y++){
        const dark=i>8||y>z-3;
        const grain=(13*i+19*y)%47<2;
        dot(dark?(grain?"A":"C"):(grain?"C":"W"),32+i+sway(y),y);
      }
    }
    facet("S",43,29,45,28,45,47,43,48);
    facet("C",20,28,22,28,22,47,20,46);
    facet("W",18,29,19,29,19,40,18,40);
    line("C",1,21,53,28,56,34,56);
    line("W",1,28,56,33,56);
    disk("S","B",cap,12,14.4,7.15,4);
    disk("A","S",cap,9,16.65,8.5,6);
    arc("A",3,cap,12,15,7.8,.98,2.75);
    line("C",2,cap-12,14,cap-12,17);
    oval("C",cap,9,16.35,7.95);
    oval("W",cap-2,8,13.4,6.5);
    for(const [u,v] of [[-7,0],[0,-3],[7,0],[0,3]]){
      oval("A",cap+u,9+v,2.85,1.95);
      oval("D",cap+u,8+v,2.35,1.5);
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
return saltshaker_iso;
},
function(){
const ketchup_iso = (() => {
  // ケチャップ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", B: "#515778", S: "#778bb2", A: "#abc2df", C: "#daefff",
    W: "#fffffb", M: "#80142b", E: "#be1325", R: "#f02b22", P: "#ff7550",
    I: "#ffada0"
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
    const p=pulse(t,6,12,16,22)+.7*pulse(t,23,28,29,36);
    const rise=Math.round(2*p);
    // 手の当たるくびれと丸い肩の断面
    const profile=[[20-rise,10],[23,13],[27,16],[31,16.9],[34,16.8],[40,15],[46,16],[51,17.4],[53,16.55],[55,14.6]];
    for(let n=profile.length-1;n>0;n--){
      const [y0,r0]=profile[n-1],[y1,r1]=profile[n];
      for(let y=y1;y>y0;y--){
        const r=r0+(r1-r0)*(y-y0)/(y1-y0)-3*p*Math.max(0,1-Math.abs(y-40)/10);
        for(let i=-Math.floor(r);i<=r;i++){
          const u=i/r,depth=Math.sqrt(1-u*u);
          const f=y>53?"M":y>51?"E":u<-.92||u>.9?"M":u<-.78||u>.58?"E":u<-.41?"P":"R";
          rect(f,32+i,y,1,1+Math.round(depth*6));
        }
      }
    }
    oval("R",32,27-rise,14.6,5.4);
    arc("P",3,32,30-rise,12.7,5.2,2,3);
    for(let y=26;y<52;y++){
      const inset=Math.round(p*2*Math.max(0,1-Math.abs(y-43)/10));
      if(y<=34||y>=44)line("I",2,22+inset,y,23+inset,y);
    }
    line("W",1,22,27,21,30,21,32);
    disk("P","M",32,18-rise,12.35,5.7,4);
    // 注ぎ口と白い環
    disk("A","B",32,14-rise,11.8,5.5,6);
    disk("W","A",32,13-rise,11.45,5.4,5);
    arc("C",2,32,16-rise,10.8,5.45,1.4,3);
    for(let i of [-7,-4,1,5])line("W",1,32+i,18-rise,32+i,20-rise);
    poly("A",29,2-rise,35,2-rise,40,13-rise,37,15-rise,29,16-rise,24,13-rise);
    poly("C",29,2-rise,33,2-rise,35,13-rise,32,15-rise,25,13-rise);
    poly("W",29,3-rise,31,3-rise,30,14-rise,26,13-rise);
    oval("M",32,2-rise,3.25,1.57);
    oval("E",31,2-rise,1.55,1);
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
return ketchup_iso;
},
function(){
const teapot_iso = (() => {
  // ティーポット　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23182f", B: "#5a5886", S: "#8189b7", A: "#afbde0", C: "#d8e3ff",
    W: "#fffffa", a: "#1c296a", b: "#2340a2", c: "#336ad7", d: "#6f9fff"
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
    const l=pulse(t,5,13,16,22)+.6*pulse(t,22,26,27,32)+.35*pulse(t,32,35,35,39);
    // 奥へ回る持ち手、高台
    curve("B",7,18,23,-1,2,-5,34,15,39);
    curve("A",6,18,22,0,2,-5,33,15,38);
    curve("W",4,19,22,2,3,-6,30,13,36);
    disk("A","a",29,50,12.75,6.4,3);
    arc("c",1,29,52,12.55,5.8,1,2.8);
    ball("BSAACCWW",29,36,19.9,18.75);
    arc("S",3,29,24,17.2,9,.23,2.92);
    arc("b",3,29,23,17.2,8.9,.2,3);
    arc("d",2,29,22,17.2,8.9,1.7,2.95);
    arc("W",2,28,35,14.3,11.4,2.85,3.35);
    // 反りのある先と内側の青い縁
    tube("BSAACCW",42,41,7.5,48,39,5.4,52,34,4.2,55,26,3.4,56,24,3.5);
    curve("W",2,40,36,50,36,54,23);
    oval("c",56,23,5.3,2.8,.24);
    oval("a",56,22,4.2,1.85,.24);
    line("d",1,54,23,57,24);
    disk("a","b",29,20,14.5,7.4,3);
    oval("B",29,20,11.45,5.25);
    const h=18-Math.round(4*l),s=-l*.11;
    disk("A","a",29,h,15.6,7.5,3,s);
    oval("c",29,h,15.5,7.35,s);
    oval("C",29,h-1,13.75,6.45,s);
    oval("W",27,h-2,11.5,6.5,s);
    arc("d",1,29,h,15,7.3,1.5,3.3,s);
    ball("abccd",29-l,h-7,5.2,4.85,s);
    line("W",1,26-l,h-8,28-l,h-10,30-l,h-10);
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
return teapot_iso;
},
function(){
const papercup_iso = (() => {
  // 紙コップ　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#6888b9", A: "#99bce6", C: "#dbf1ff",
    W: "#fffef9", c: "#128fea", d: "#48d4fc", n: "#9afaff"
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
    const k=Math.round(4*(pulse(t,4,11,13,19)+.45*pulse(t,21,24,25,29)));
    disk("A","S",32,51,15.45,7.8,2);
    arc("C",1,32,52,15.4,7.65,1.25,3);
    // 帯の上下端も紙のカーブに沿う
    for(let y=51;y>=13;y--){
      const f=(51-y)/38,r=15.5+(6-k)*f,h=7.6+f*(3.4+k*.6);
      const band=y>=21&&y<=35;
      for(let i=-Math.floor(r);i<=r;i++){
        const u=i/r,d=Math.round(Math.sqrt(1-u*u)*h);
        const color=band?(u>.54||u<-.91?"c":u<-.4?"n":"d"):(u>.81?"S":u>.46||u<-.92?"A":u<.01?"W":"C");
        rect(color,32+i,y,1,d+1);
      }
    }
    line("W",2,19+k*.65,32,20+k*.55,41);
    const r=23-k,h=11.6+k*.62;
    // 巻き縁と空の内側
    disk("C","S",32,13,r+.3,h,3);
    arc("A",2,32,14,r-.55,h,.6,3);
    oval("W",32,12,r+.3,h);
    oval("S",32,12,r-3.45,h-2.8);
    oval("A",33,13,r-4.55,h-3.95);
    oval("C",35,15,r-7.3,h-6.15);
    arc("W",1,32,12,r-2.3,h-1.8,.1,2.7);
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
return papercup_iso;
},
function(){
const laundrybasket_iso = (() => {
  // 洗濯かご　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", C: "#dbf1ff", W: "#fffef9", Q: "#192f60",
    b: "#1067ae", c: "#1d96d2", d: "#4ed6fa", n: "#9efbff"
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
    const flex=pulse(t,4,14,18,27)+.38*pulse(t,27,31,32,38);
    const pinch=Math.round(3*flex),r=28.6-pinch;
    disk("b","Q",32,47,22.7,10.4,2,-.18);
    for(let y=46;y>=16;y--){
      const f=(46-y)/30;
      const w=22.6+(r-23.7)*f;
      for(let i=-Math.floor(w);i<=w;i++){
        const u=i/w,v=Math.sqrt(1-u*u);
        const base=y-i*.18,edge=base+(10.35+f*2.85)*v;
        const color=u>.77||u<-.93?"b":u>.37||u<-.76?"c":"d";
        rect(color,32+i,base,1,edge-base);
      }
    }
    // 手前の縦穴は底に向かって細く絞る
    for(let n=-4;n<=4;n++){
      const u=Math.sin(n*.279),v=Math.cos(n*.295);
      const x=32+u*(25-pinch),y=22+v*12-u*4.7;
      const X=32+u*21.6,Y=42+v*10.3-u*4;
      const w=Math.round(3.6*v);
      for(let j=Math.round(y);j<=Math.round(Y);j++){
        const i=Math.round(x+(X-x)*(j-y)/(Y-y))-Math.floor(w/2);
        if(v>.55)dot("n",i+w,j);
        rect("Q",i,j,w,1);
        if(j>y+2&&j<Y-1&&w>2)rect("b",i+1,j,w-2,1);
      }
    }
    disk("n","b",32,16,r,13.7,4,-.18);
    arc("d",2,32,18,r-.7,13.6,.3,2.9,-.18);
    oval("Q",32,16,r-3.15,10.85,-.18);
    oval("b",32,17,r-4.35,9.45,-.18);
    oval("c",33,21,r-8.65,5.65,-.18);
    arc("W",1,32,16,r-1.45,12.55,2.1,4.5,-.18);
    // 向かい合う二つの持ち手
    for(const side of [-1,1]){
      const x=32+side*8,y=16+side*10;
      line("Q",6,x-7,y+3,x+6,y-3);
      line("c",5,x-7,y+1,x+6,y-5);
      line("n",3,x-7,y,x+6,y-6);
      line("W",1,x-6,y-1,x,y-4);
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
return laundrybasket_iso;
},
function(){
const sponge_iso = (() => {
  // スポンジ　12fps・42コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 7, oy = 6;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", J: "#ae4621", O: "#d76622", T: "#ff9836", G: "#ffbf23",
    Y: "#ffe577", I: "#ffd18b", F: "#fff3bc", V: "#12482e", N: "#18733a",
    U: "#259647", L: "#74c93a"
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
  function draw(t,a) {
    const p=pulse(t,5,12,15,21)-.24*pulse(t,21,24,24,29)+.15*pulse(t,29,31,32,36);
    const scale=1+p*.09,h=1-p*.32;
    function plane(...q){
      return q.map((v,i)=>i%2?Math.round(50+(v-50)*h):Math.round(32+(v-32)*scale));
    }
    const shape=[5,25,7,22,35,8,41,8,57,16,59,19,59,22,56,25,29,39,23,39,7,31,5,28];
    // 明るい気泡の層、硬い緑の層
    for(let dy=20;dy>=0;dy--){
      const c=dy>18?"J":dy>16?"O":dy>8?"T":dy>6?"V":dy>2?"N":"U";
      const q=shape.map((v,i)=>i%2?v+dy:v);
      poly(c,...plane(...q));
    }
    poly("G",...plane(6,35,23,44,28,44,28,56,23,56,8,49,6,47));
    poly("Y",...plane(6,36,23,44,25,44,25,54,22,54,7,47,6,45));
    line("F",1,...plane(8,39,15,42,18,42));
    line("G",1,...plane(30,45,53,33,57,30));
    // 側の大小のくぼみ
    for(const [i,j,r] of [[10,43,1.7],[17,48,1.1],[21,46,1.55],[24,53,1],[14,47,.85],[31,51,1.4],[36,45,1.9],[40,47,.8],[45,40,1.25],[50,41,1.8],[55,35,1.25],[33,46,.8]]){
      const [x,y]=plane(i,j);
      oval(i<28?"F":"G",x,y+1,r+.5,r*h);
      oval(i<28?"T":"O",x,y,r,r*h);
      dot(i<28?"O":"J",x,y);
    }
    line("L",2,...plane(8,25,35,11,40,11,46,14));
    line("Y",1,...plane(10,23,22,17));
    for(const q of [[13,28,16,29],[23,22,26,22],[29,27,30,28],[36,16,39,16],[44,20,46,21],[51,20,53,19],[36,29,38,28],[23,34,27,33],[17,25,18,25],[46,24,47,24]]){
      line(q[0]%3===0?"L":"N",q[0]%2===0?2:1,...plane(...q));
    }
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
return sponge_iso;
},
function(){
const faucet_iso = (() => {
  // 蛇口　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 11, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", B: "#515778", S: "#7182ad", A: "#9dbae5", C: "#deefff",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", b: "#1959be", c: "#1f91f4",
    d: "#5dcaff"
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
    const rotation=pulse(t,3,16,29,43),d=pulse(t,15,30,38,41);
    // 背面の座金と右下へ伸びるパイプ
    oval("B",9,27,9.35,15.35,-.38);
    oval("C",10,26,8.85,14.65,-.38);
    oval("A",12,27,8.1,14.25,-.38);
    oval("S",13,28,7.25,12.45,-.38);
    arc("W",2,10,26,8.55,14.15,2.65,4.3,-.38);
    tube("BSSAACCW",13,27,6.5,28,34,6.6,42,36,6.3,48,36,6,52,39,5.95,53,43,5.85);
    line("C",1,17,26,27,31);
    line("W",1,35,30,43,33,48,33,51,36);
    if(d){
      const y=46+Math.round(6*pulse(t,34,39,42,44)**2);
      tube("bcddW",53,y+Math.max(0,t-37)*1.7,.5,53,y+7*d,4.35*d,53,y+8*d,3.45*d);
      if(d>.5)line("W",1,51,y+5*d,51,y+8*d);
    }
    disk("C","B",53,42,7.4,3.5,5);
    disk("A","S",53,41,7.3,3.3,4);
    line("W",2,49,43,49,46);
    arc("B",1,53,43,7,3.4,0,3.14);
    // 本体に差し込む軸
    disk("A","B",29,22,9.5,4.65,14);
    disk("C","S",29,21,8.85,4.3,14);
    rect("A",22,25,6,12);
    rect("C",23,24,3,10);
    disk("S","B",29,12,4.4,2.5,10);
    rect("A",26,14,3,8);
    const ends=[];
    for(let i=0;i<4;i++){
      const b=(rotation+i)*Math.PI/2;
      ends.push([29+15*Math.cos(b),11+7*Math.sin(b)]);
    }
    for(const [x,y] of ends.sort((u,v)=>u[1]-v[1])){
      line("B",6,29,12,x,y+1);
      line("A",4,29,11,x,y);
      line("C",1,29,10,x,y-1);
      ball("BSAACW",x,y,4.3,4.15);
      line("W",1,x-2,y-2,x,y-2);
    }
    disk("A","B",29,10,6.25,3.8,4);
    disk("R","M",29,9,4.4,2.45,2);
    line("W",1,27,9,29,8);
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
return faucet_iso;
},
function(){
const showerhead_iso = (() => {
  // シャワーヘッド　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", Z: "#027c89", z: "#92ffdc", a: "#183783",
    b: "#1957b7", c: "#128fea", d: "#48d4fc", n: "#9afaff"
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
  function draw(t,a) {
    const step=Math.round(2*(pulse(t,4,9,18,22)+pulse(t,29,33,42,47)));
    const spin=.72*pulse(t,7,16,31,42);
    // 握りと接続部
    tube("DBSAACW",11,51,8.65,32,31,7.4,39,26,8.2);
    line("W",2,7,47,27,28);
    oval("D",10,53,8.1,4.65,.67);
    oval("S",10,52,7.55,3.65,.67);
    line("A",1,4,48,14,55);
    oval("B",10,54,5.75,2.45,.66);
    line("D",9,16,44,23,37);
    line("S",7,15,43,22,36);
    line("Z",5,14+step,43-step,19+step,38-step);
    line("z",1,13+step,42-step,18+step,37-step);
    // 円盤の肉厚と青い縁
    ball("BSSAACWW",38,21,19.4,20.4,-.18);
    oval("S",42,23,18.6,18.95,-.16);
    oval("b",44,24,17.55,18.6,-.16);
    oval("c",44,23,16.8,17.55,-.16);
    arc("n",2,44,23,16.35,16.95,2.7,5.4,-.16);
    oval("a",44,23,15.35,15.8,-.16);
    oval("A",44,23,14.5,15.25,-.16);
    oval("C",44,23,13.45,13.9,-.16);
    for(let ring=0;ring<=2;ring++){
      const count=[1,6,12][ring];
      for(let i=0;i<count;i++){
        const b=spin+2*Math.PI*i/count;
        const dx=Math.round(5.45*ring*Math.cos(b));
        const x=44+dx,y=23+Math.round(5.9*ring*Math.sin(b)-dx*.16);
        oval("b",x,y,1.4);
        dot("a",x,y);
        dot("d",x,y+1);
      }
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
return showerhead_iso;
},
function(){
const detergent_iso = (() => {
  // 洗濯洗剤　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 12, oy = 13;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#6888b9", A: "#99bce6", C: "#dbf1ff",
    W: "#fffef9", Q: "#104362", b: "#1957b7", c: "#128fea", d: "#48d4fc",
    x: "#38caf8bb"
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
    const spin=pulse(t,3,19,23,40),h=Math.round(spin*4);
    // 白い樹脂の底とくびれ
    disk("A","B",31,47,21.8,9.55,3);
    for(let y=47;y>=17;y--){
      const u=Math.min(1,Math.max(0,(32-y)/15));
      const flex=Math.max(0,1-Math.abs(y-38)/8);
      const w=21.6-3.6*flex-7.6*u*u;
      const x=31+u*6;
      for(let i=-Math.floor(w);i<=w;i++){
        const z=i/w;
        const d=Math.sqrt(1-z*z)*(9.4-u*3);
        const c=z>.85?"S":z>.55||z<-.92?"A":z>-.05||z<-.72?"C":"W";
        rect(c,x+i,y,1,1+Math.round(d));
      }
    }
    line("A",1,31,47,40,43,44,43);
    line("W",2,14,48,21,51,26,52);
    // 一体成形の持ち手。抜きの奥に暗い面
    tube("BSACWW",16,36,5,10,28,5.8,14,19,5.7,23,12,5.4,34,13,5.2);
    oval("A",21,25,9.25,8.9,-.68);
    oval("B",20,24,7.65,7.3,-.68);
    oval("",19,23,5.85,5.95,-.68);
    arc("C",1,21,25,9.8,9.2,.1,1.7,-.68);
    disk("A","S",38,12,10.35,4.9,6);
    arc("C",1,38,14,10.35,4.9,.15,3);
    arc("W",1,38,16,10.35,4.9,1.2,2.9);
    // 回して浮かす半透明の計量キャップ
    disk("b","Q",38,12-h,12.25,5.75,3);
    disk("d","x",38,6-h,11.55,5.65,7);
    oval("c",38,6-h,10.2,4.25);
    oval("d",37,6-h,8.55,3.65);
    arc("C",1,38,6-h,11.1,5.2,2.4,4.9);
    for(let i=-10;i<=10;i++){
      const k=(i+40-Math.round(14*spin))%5;
      const y=6-h+Math.round(5.5*Math.sqrt(1-(i/11.5)**2));
      if(k<2){
        rect(k?"c":"d",38+i,y,1,7);
        if(!k&&i<2)rect("W",38+i,y,1,2);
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
return detergent_iso;
},
function(){
const dustpan_iso = (() => {
  // ちりとり　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", D: "#35314b", B: "#515778", S: "#778bb2", W: "#fffffb",
    M: "#9b1136", E: "#cd1737", R: "#fa3745", P: "#ff7371"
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
    const p=pulse(t,3,15,20,32)+.32*pulse(t,32,35,36,42);
    const lift=Math.round(4*p);
    const y=30-lift,u=20-lift;
    // 扇形の底板と奥側の壁
    poly("M",8,y+5,28,y-5,61,35,61,39,25,57,20,55,8,y+9);
    poly("E",9,y+3,30,y-7,60,34,25,53);
    poly("P",14,y+4,31,y-5,57,36,26,52);
    poly("R",14,y+4,31,y-5,56,36,27,50);
    poly("P",20,y+6,33,y-1,54,36,29,48);
    poly("M",31,y-6,31,u-6,48,u-1,60,34,55,35);
    poly("R",31,u-6,34,u-7,51,u,61,34,58,35,48,u+3);
    line("P",1,32,u-6,48,u,54,u+7);
    poly("E",7,u+6,31,u-6,31,y-5,10,y+6);
    line("P",2,8,u+6,31,u-6);
    // 近い側の立ち上がり
    poly("M",8,u+6,19,u+13,25,53,24,56,11,y+14,8,y+8);
    poly("E",10,u+8,18,u+14,23,52,13,y+13);
    line("R",2,9,u+6,18,u+12,24,51);
    line("P",1,10,u+5,18,u+11,24,48);
    // 接地するゴムの縁を軸にする
    panel("D",25,53,37,5);
    line("B",2,25,53,61,35);
    line("S",1,25,52,61,34);
    line("B",1,26,56,60,39);
    // 握りの吊り穴
    tube("MMEERP",6,13-lift,6.55,22,24-lift,6.4);
    line("M",2,16,28-lift,26,20-lift);
    line("P",3,10,9-lift,23,18-lift);
    line("W",1,11,9-lift,18,14-lift);
    oval("M",7,12-lift,4.1,3.45,.25);
    oval("",7,11-lift,3.34,2.75,.25);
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
return dustpan_iso;
}
]);
