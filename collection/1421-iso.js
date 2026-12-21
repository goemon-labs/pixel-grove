window.pixelBatch("1421-iso",[
function(){
const stethoscope_iso = (() => {
  // 聴診器　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 11, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", Q: "#104362", Z: "#027c89", X: "#24cab9",
    z: "#92ffdc"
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
    const tap=pulse(t,3,8,8,13)+.72*pulse(t,13,18,18,24);
    const dx=Math.round(Math.sin(a)),dy=Math.round(3*tap),cx=48+dx,cy=23+dy;
    const pts=[];
    for(let i=0;i<=30;i++){
      const u=i/30;
      pts.push(18+(cx-18)*(.5-.5*Math.cos(Math.PI*u)),42+(dy-7)*u+Math.sin(Math.PI*u)*(17+tap));
    }
    for(const [w,c] of [[8,"Q"],[6,"Z"],[3,"X"],[1,"z"]])line(c,w,...pts);
    // 銀の耳管は左右で奥行きをずらす
    for(const [x,y,d] of [[23,4,1],[14,10,-1]]){
      for(const [width,c] of [[7,"D"],[5,"A"],[2,"W"]]){
        curve(c,width,x,y,x+11*d,y-4,x+13*d,y+9,x+10*d,y+17);
      }
      tube("DBSAC",x+4*d,y-1,3.75,x+d,y,3.85);
      ball("BSACW",x,y,3.9,4.45);
    }
    for(const [w,c] of [[9,"Q"],[6,"Z"],[3,"X"]]){
      curve(c,w,4,26,5,47,28,41,31,20);
      line(c,w,17,38,18,43);
    }
    line("z",1,3,26,4,31,6,34);
    line("z",1,28,26,30,20);
    disk("B","D",18,42,6.5,3.25,3);
    arc("C",2,18,41,6,3,.8,3.25);
    // チェストピースの金属の縁と中央のふくらみ
    disk("S","D",cx,cy+9,5.75,3.3,5);
    for(let z=4;z>=0;z--)oval(z>3?"D":"B",cx-z,cy-z*.5,11.75,12.4,-.26);
    oval("S",cx,cy,11.75,12.55,-.26);
    oval("C",cx-.5,cy-.8,11.2,11.6,-.26);
    arc("W",2,cx,cy,11,11.2,3.48,5.38,-.26);
    oval("Q",cx+.4,cy,8.35,8.9,-.26);
    ball("QZXzC",cx+1,cy-.6,7.5,7.9,-.26);
    ball("BSACW",cx+2,cy-1,5.4,5.6,-.26);
    line("W",2,cx-1,cy-3,cx+2,cy-5);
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
return stethoscope_iso;
},
function(){
const ivbag_iso = (() => {
  // 点滴バッグ　12fps・40コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 12, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", B: "#526291", S: "#7994c5", A: "#9ecbf4", C: "#dbf3ff",
    W: "#fffffc", Z: "#008ba8", b: "#0b61bb", c: "#1095ee", d: "#39d9ff",
    n: "#9af5ff"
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
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    curve("B",5,38,53,36,59,43,58,46,60);
    curve("C",2,37,53,35,59,42,58,45,60);
    // 短い口と、透明の滴下筒
    disk("S","B",23,38,5.75,2.6,7);
    disk("C","Z",23,40,5.2,2.3,4);
    line("n",2,20,41,20,44);
    disk("S","B",38,38,7.75,3.5,14);
    disk("A","A",37,38,6.45,2.9,13);
    disk("C","C",38,39,5.5,2.35,12);
    oval("n",38,51,5.35,2.35);
    arc("d",1,38,52,5,2.3,0,Math.PI);
    line("W",2,33,42,33,49);
    disk("B","S",38,36,6.15,2.35,4);
    const stage=t%20,r=stage<3?0:stage<7?1.5:2.55;
    if(stage<14){
      const y=43+Math.round(Math.max(0,stage-8)**2*.235);
      if(!r)dot("c",38,y);
      else{
        ball("bcd",38,y,r,r+.3);
        dot("n",38,y-1);
        if(r>2)dot("W",37,y);
      }
    }
    if(stage>=14&&stage<18){
      oval("d",38,51,4.9,1.6);
      line("W",1,35,51,39,51);
    }
    // 吊り穴と、溶着した縁
    rim("S","B",8,17,27,5,43,3,50,8,51,29,47,35,19,44,10,40,7,32);
    poly("A",10,15,20,10,22,5,36,0,40,3,45,4,50,8,19,20);
    poly("C",14,17,23,12,26,7,40,2,44,6,50,8,50,29,46,34,20,43,13,39);
    panel("B",26,8,14,7,-.33);
    panel("",28,9,10,4,-.33);
    poly("A",13,20,18,15,40,9,47,11,48,28,44,33,20,40,14,37);
    poly("n",15,20,20,16,40,11,45,13,46,27,43,31,21,38,16,35);
    poly("c",16,24,45,17,46,27,42,31,23,37,17,34);
    poly("d",17,24,42,17,42,28,37,31,22,35,17,32);
    oval("n",31,22,14.55,4.5,-.26);
    arc("W",1,31,22,14,4,.42,2.75,-.26);
    line("W",2,12,19,12,31);
    line("C",2,18,19,18,30);
    line("W",2,20,36,23,36,29,34);
    for(let j=0;j<3;j++)panel("b",j===1?39:35,20+4*j,j===1?5:9,1,-.32);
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
return ivbag_iso;
},
function(){
const eyedrops_iso = (() => {
  // 目薬　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#162245", B: "#526291", S: "#7994c5", A: "#9ecbf4", C: "#dbf3ff",
    W: "#fffffc", a: "#153b84", b: "#0b61bb", c: "#1095ee", d: "#39d9ff",
    n: "#9af5ff"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const f=pulse(t,5,19,24,38),h=10-Math.round(f*4);
    // 扁平なガラス瓶の肩と角
    for(let j=0;j<=21;j++){
      const r=j<3?2-j:j>13?(j-13)*1.55:0;
      const x=32,y=49-j;
      oval(j>3?"A":"S",x,y,23.65-r,10.6-r*.48,-.29);
      if(j>1)oval(j>18?"C":"n",x-1,y,21.25-r,9-r*.42,-.29);
    }
    poly("c",15,41,21,39,47,30,51,31,51,45,46,49,25,56,19,55,15,51);
    poly("d",15,41,24,40,46,31,48,34,48,43,44,47,24,54,19,53,15,50);
    oval("n",33,36,18.5,6.65,-.29);
    poly("n",21,41,40,34,42,42,38,47,25,51,21,49);
    line("C",2,17,40,22,42,29,41);
    line("W",2,14,32,13,36,13,45);
    line("W",2,22,47,22,51,25,52);
    arc("W",1,32,48,22,10.7,.45,2.22,-.29);
    line("A",2,52,31,52,43);
    line("C",1,51,29,52,39);
    arc("C",1,32,49,21,10.6,.3,2.62,-.29);
    line("C",2,16,33,20,30);
    disk("W","S",32,21,11.6,5.4,7);
    disk("C","C",30,21,9.2,4.8,7);
    line("W",3,25,22,25,29);
    arc("A",1,32,24,11,5,0,2.65);
    // キャップの縦溝が回る
    disk("b","a",32,h,14.85,6.7,14);
    disk("c","b",31,h,13.6,6.4,11);
    panel("c",20,h,10,12,.3);
    for(let x=19+Math.round(10*f)%4;x<=44;x+=4){
      const y=h+Math.round(6*Math.sqrt(1-((x-32)/14)**2));
      rect(x<32?"b":"a",x,y,1,10);
      rect(x<32?"n":"d",x+1,y,1,9);
    }
    disk("d","a",32,h,14.55,6.35,1);
    oval("c",32,h,12.3,5.2);
    arc("n",1,32,h,13.5,6.15,2.6,4.71);
    arc("W",2,32,h,12,5,3.42,4.33);
    arc("c",1,32,h+12,14,6.6,.48,2.6);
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
return eyedrops_iso;
},
function(){
const pill_iso = (() => {
  // 錠剤　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23182f", B: "#5a5886", S: "#8189b7", A: "#afbde0", C: "#d8e3ff",
    W: "#fffffa"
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
    const k=Math.sin(a),lean=Math.round(2*k),s=k*.083,ry=17.6-k*1.36;
    for(let j=16;j>=0;j--){
      const u=32+lean*(16-j)/16,r=29.4-Math.max(0,j-13)*.9;
      for(let x=Math.ceil(-r);x<=r;x++){
        const y=23+j+s*x,edge=Math.sqrt(1-(x/r)**2);
        const c=j>=15?(x>5?"B":"S"):x>22?"B":x>13?"S":x>3?"A":x>-12?"C":x>-20?"W":x>-27?"C":"A";
        line(c,1,u+x,y-ry*edge,u+x,y+ry*edge);
      }
    }
    const cx=32+lean;
    disk("A","S",cx,23,29.4,ry,2,s);
    oval("C",cx-.64,22,28.65,ry-.5,s);
    oval("W",cx-1,21,25.55,ry-2.35,s);
    arc("W",2,cx,23,27.8,ry-1.52,2.15,4.61,s);
    // 割線が奥から手前に走る
    const z=ry*.78;
    line("C",4,cx-15,23-z-15*s,cx+16,22+z+16*s);
    line(k>.72?"B":k<-.7?"C":k<-.25?"A":"S",2,cx-16,23-z-15*s,cx+15,22+z+16*s);
    line(k>.3?"C":"W",1,cx-13,23-z-14*s,cx+18,22+z+16*s);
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
return pill_iso;
},
function(){
const crutch_iso = (() => {
  // 松葉杖　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 13;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", H: "#773a21", J: "#9c5525", O: "#c47e3b",
    T: "#e9a656", I: "#ffd18e", F: "#fff3bc"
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
  function turn(x,y,a,...p) {
    const q=[],c=Math.cos(a),s=Math.sin(a);
    for(let i=0;i<p.length;i+=2){
      const u=p[i]-x,v=p[i+1]-y;
      q.push(x+c*u-s*v,y+s*u+c*v);
    }
    return q;
  }
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const f=pulse(t,7,16,20,31),c=Math.round(2*f),tilt=.087*Math.sin(a);
    const q=(...pts)=>turn(32,53,tilt,...pts).map((x,i)=>x+(i%2?c:0));
    // 二本の銀の支柱の間に木の握りを渡す
    tube("DBSACW",...q(32,29),3.95,...q(32,50),4.65);
    for(const d of [1,-1]){
      const x=32+d*11,y=11-d*5.5;
      tube("DBSACW",...q(x,y),3.5,...q(x,y+17),3.5,...q(32+d*4,39-d*1.5),3);
      line("W",1,...q(x-1,y+3,x-1,y+14));
      if(d===1){
        line("D",7,...q(21,30,43,19));
        tube("HJOTIF",...q(21,29),3.1,...q(43,18),3.1);
        line("F",1,...q(23,26,40,18));
      }
    }
    ball("DBSAC",...q(21,28),3.6,3.6);
    dot("B",...q(21,28));
    oval("B",...q(32,40),6.6,3.8,-.28);
    oval("C",...q(31,39),5.5,2.35,-.28);
    for(let j=0;j<3;j++)dot("B",...q(32,44+j*3));
    tube("HJOTIF",...q(16,15),4.4,...q(19,16),4.15,...q(44,5),4.1,...q(48,2),4.3);
    line("F",2,...q(14,13,18,14,42,3,46,0));
    arc("J",2,...q(16,15),4.25,3.5,.7,3);
    const r=6.5+.6*f;
    disk("B","D",32,50+c,r,3.1,6-c);
    arc("B",1,32,54,r,3,0,3.14);
    arc("S",1,32,50+c,r,3.1,.63,3.2);
    oval("S",32,50+c,4.6,1.92);
    line("A",1,28,50+c,31,49+c);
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
return crutch_iso;
},
function(){
const tooth_iso = (() => {
  // 歯　12fps・52コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#23182f", S: "#8189b7", A: "#afbde0", C: "#d8e3ff", W: "#fffffa",
    d: "#6fd3ff", n: "#c7f6ff"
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
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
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
    tube("SSACW",38,25,14,46,32,11.5,45,47,7.3,43,55,4.15);
    tube("SAACW",24,27,15.6,21,37,12.5,21,51,8.25,22,59,4.35);
    ball("SACCW",32,23,26.4,18.6,-.18);
    ball("SACWW",25,15,15.8,12.48,-.21);
    ball("SACCW",43,18,15.95,15.65,.22);
    ball("SACCW",20,24,15.82,14.95,.32);
    ball("SACCW",39,27,16.65,14.6,-.24);
    poly("C",9,26,16,26,29,31,38,28,47,25,40,36,30,38,16,44);
    curve("W",5,11,25,14,35,19,39,20,50);
    curve("C",3,21,45,22,53,22,57);
    curve("W",3,34,32,38,38,40,48);
    curve("A",2,48,36,49,42,43,51);
    curve("A",2,28,43,31,38,34,40);
    curve("C",2,15,32,18,44,26,38);
    // 見下ろした咬合面、四つの丸みの間の溝
    curve("C",5,17,14,28,14,35,27,45,12);
    curve("A",2,19,15,31,18,33,24,44,13);
    line("C",2,31,20,30,24,27,26);
    line("W",2,31,19,34,15,38,14);
    if(t<31){
      for(let y=0;y<=64;y++)for(let x=4;x<=59;x++){
        if(!at(x,y))continue;
        const d=x+Math.round((y-13)*.28)-t*2.45+7;
        if(d>=0&&d<5)dot(d>=4?"n":"W",x,y);
      }
    }
    const g=Math.round(4*pulse(t,19,23,24,29));
    if(g){
      spark("d",50,7,g+1);
      spark("W",50,7,g);
    }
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
return tooth_iso;
},
function(){
const ear_iso = (() => {
  // 耳　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 13, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#351a2b", W: "#fff9e4", j: "#662537", H: "#943e35", J: "#c95e45",
    O: "#ea8261", T: "#ffa27b", I: "#ffcc99", F: "#ffe7bc"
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
  function draw(t,a) {
    const flick=pulse(t,5,11,13,18)+.65*pulse(t,23,27,28,33);
    const lag=pulse(t,10,16,18,25)-.5*pulse(t,25,31,32,40);
    const u=Math.round(3.2*flick),v=Math.round(2.8*lag);
    // 耳輪から耳たぶへ
    tube("jHJOT",27-u,24,21.6,26,35,16.55,30+v,51,11.65);
    ball("jHJOTIF",30-u,23,22.5,21.45,-.24);
    ball("HJOTI",32+v,48,12.5,13.4,-.25);
    ball("HJOTI",32,33,16.8,16.65,-.36);
    oval("J",31-u,25,15.4,15.9,-.36);
    oval("H",33-u,26,13.5,13.75,-.36);
    oval("O",35-u,28,12.3,12.75,-.29);
    curve("T",5,21,40,4-u,18,37-u,-8,49-u,19);
    curve("I",3,17-u,31,8-u,14,37-u,-5,46-u,13);
    curve("F",2,15-u,21,18-u,9,31-u,6);
    curve("W",1,23-u,10,27-u,7,33-u,7);
    // 内側の折り返しと耳珠
    curve("H",4,42-u,18,30,18,29,29);
    curve("T",5,38-u,17,26-u,16,25,34);
    curve("I",3,36-u,16,24-u,17,24,27);
    tube("HJOTI",23,27,4.6,30,39,5.3,31+v,46,5.3);
    curve("I",3,23,24,23,33,29,39);
    oval("H",38,35,6.9,8.9,.15);
    curve("j",5,39,30,34,34,35,39);
    ball("HJOTI",45,34,6.55,8.35,.15);
    line("I",2,44,30,43,34);
    curve("T",6,28+v,44,31+v,53,42,41);
    curve("I",3,26+v,48,29+v,56,37+v,50);
    arc("O",2,31+v,48,10,9,.3,2.2,-.28);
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
return ear_iso;
},
function(){
const brain_iso = (() => {
  // 脳　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#32192c", W: "#fff2dd", M: "#942947", E: "#ca405f", R: "#f86b82",
    P: "#ff9b9f", H: "#904052", O: "#c36272", I: "#ffc1b0", u: "#ffd2c3"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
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
    // 小脳と脳幹
    tube("MHOI",24,41,6.5,35,55,5.9,38,58,4.5);
    line("P",2,31,49,36,56);
    ball("MHOIP",18,45,14.45,11.25,.18);
    for(let i=0;i<3;i++){
      curve("M",2,6+i,44+i*3,14,50+i*3,25,47+i*3);
      curve("P",1,6+i,43+i*3,14,49+i*3,24,46+i*3);
    }
    // 上側の奥の半球、近い側の丸い脳回
    ball("MMERPu",33,23,26.9,20.4,.07);
    for(const [x,y,r,h,s] of [[17,21,11,12,-.4],[29,13,11,10,0],[43,15,12,10,.38],[52,24,9.4,11,.44],[20,31,17,14,-.26],[35,36,14,13,-.27],[51,34,11.45,12.4,-.32],[13,33,11.65,11.45,.18],[28,26,10.9,11,-.4],[41,25,12.7,9.2,-.24]]){
      ball("MMERRP",x,y,r,h,s);
    }
    for(const p of [[7,26,10,19,20,23,16,30],[15,21,16,11,24,17,26,9],[20,21,25,24,32,20,29,15],[32,20,35,10,39,20,40,24],[40,12,46,20,50,11,54,23],[45,20,40,27,48,32,53,25],[30,25,33,31,23,35,23,39],[9,34,17,31,15,40,25,39],[21,30,24,27,23,24],[29,36,39,38,35,29,42,29],[41,42,44,34,53,42,57,31],[28,43,31,39,36,44,37,39]]){
      curve("M",3,...p);
      curve("E",2,...p.map((n,i)=>i%2?n-1:n));
    }
    curve("P",2,7,29,10,25,13,27);
    curve("u",2,21,12,27,6,33,7);
    line("u",2,39,9,42,8,46,10);
    if(t<47)for(let y=2;y<49;y++)for(let x=1;x<=62;x++){
      const d=Math.abs(t*1.66-10-x-.24*y),c=at(x,y);
      if(d<5&&c==="P")dot(d<2?"W":"u",x,y);
      if(d<3&&c==="R")dot("P",x,y);
      if(d<2&&c==="M")dot("E",x,y);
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
return brain_iso;
},
function(){
const lungs_iso = (() => {
  // 肺　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#32192c", M: "#942947", E: "#ca405f", R: "#f86b82", P: "#ff9b9f",
    H: "#904052", O: "#c36272", T: "#ef8e8f", I: "#ffe0c3", u: "#ffd2c3"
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
    const breath=(1-Math.cos(a))*.5,sx=.96+.08*breath,sy=.94+.1*breath;
    for(const side of [1,-1]){
      const near=side<0;
      const p=(x,y)=>[32+side*x*sx,16+(y-16)*sy-side*x*.31];
      const inflate=sx*(near?1:.93);
      // 奥の肺の縦幅を抑え、下葉の厚みを付ける
      tube("MMERRP",...p(10,18),6.75*inflate,...p(14,30),10.75*inflate,...p(17,41),11.4*inflate,...p(22,48),6.45*inflate);
      tube("MERRP",...p(8,24),5.1*inflate,...p(10,39),6.85*inflate,...p(21,45),5.7*inflate);
      curve("E",2,...p(7,42),...p(20,45),...p(26,38));
      curve("P",2,...p(15,16),...p(23,23),...p(25,35));
      if(near)curve("u",2,...p(12,15),...p(18,20),...p(21,29));
      else line("u",2,...p(9,16),...p(12,18),...p(13,21));
    }
    // 軟骨の節と、左右の気管支
    const h=23+Math.round(2*breath);
    tube("HOOTI",32,6,4.8,32,h,4.2);
    for(let j=0;j<4;j++){
      const y=7+j*(4+.27*breath);
      arc("O",1,32,y,4.35,1.75,.1,3.1);
      line("u",1,29,y,31,y+.4);
    }
    disk("I","O",32,5,5.25,2.45,1);
    oval("H",32,5,3.55,1.35);
    for(const side of [1,-1]){
      const p=(x,y)=>[32+x*side*(.97+.06*breath),y*(1+.06*breath)-side*x*.31];
      tube("HHOuI",32,h,3.3,...p(11,31),3.15,...p(17,40),1.65);
      for(const [x,y,u,v] of [[11,31,19,29],[11,31,9,38],[15,36,21,36]]){
        line("H",3,...p(x,y),...p(u,v));
        line("I",1,...p(x,y),...p(u,v));
      }
      line("I",2,32,h-1,...p(10,30));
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
return lungs_iso;
},
function(){
const foot_iso = (() => {
  // 足　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#351a2b", H: "#943e35", J: "#c95e45", O: "#ea8261", T: "#ffa27b",
    I: "#ffcc99", F: "#ffe7bc"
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
    // かかとから土踏まず、指の付け根へ
    tube("HJOOTI",14,28,13.45,27,32,10.35,41,40,14.05);
    ball("HJOOTI",38,42,13.35,12.9,.22);
    tube("JOTI",15,21,10.8,15,26,12.55,30,34,10.25,40,38,11.7);
    for(let y=12;y<=24;y++){
      oval("T",15,y,11.65,5.4);
      oval("I",12,y,7.75,4.15);
    }
    disk("T","O",15,11,11.7,5.2,2);
    oval("I",14,11,10.6,4.36);
    arc("F",1,15,11,11,5,3.1,5);
    ball("OTII",10,25,5.8,6.1);
    line("F",2,7,24,8,19);
    curve("I",3,17,22,21,31,35,31);
    const flex=Math.round(3*pulse(t,5,15,18,26));
    for(const [i,x,y,r,u,v] of [[0,55,35,6.6,44,33],[1,56,42,4.65,44,39],[2,53,48,4.3,42,43],[3,48,53,4.1,39,47],[4,41,56,3.65,35,49]]){
      const lift=pulse(t,5+i,15+i,17+2*i,24+i*3);
      const cx=x-Math.round(lift),cy=y-Math.round(lift*(4.4-i*.35));
      tube("H",u,v,r+.6,cx,cy,r+.45);
      tube("HJOTI",u,v-1,r,cx,cy-.64,r-.5);
      oval(i===3?"I":"F",cx+.25,cy-r*.47,r*.54,r*.35,.24);
      line("I",1,cx-2,cy-r*.7,cx,cy-r*.75);
    }
    tube("JOTI",35,35-flex*.55,9.15,42,37-flex*.45,7.55);
    curve("T",6,43,35-flex*.65,43,45-flex*.4,37,49);
    curve("O",2,26,40,31,44,36,43);
    curve("T",4,33,39,42,39,41,44);
    curve("I",2,28,31,34,35-flex,42,34-flex*.5);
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
return foot_iso;
}
]);
