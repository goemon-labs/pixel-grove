window.pixelBatch("971-iso",[
function(){
const wardrobe_iso = (() => {
  // 洋服だんす　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 12, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", j: "#49212b", H: "#703422", J: "#9c4926",
    O: "#c36b32", T: "#e99147", G: "#ffbf2f", Y: "#fff28a", I: "#ffc779"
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
    // 天板、側板、脚は同じ二対一の投影
    const swing=pulse(t,7,21,35,53);
    for(const [x,y] of [[14,52],[24,56],[45,46]])block("O","H","J",x,y,4,4,3,"j");
    block("H","J","H",36,38,14,28,3,"j");
    block("O","J","j",36,4,14,28,36,"H");
    poly("H",10,20,20,25,20,53,10,48);
    poly("J",11,22,18,26,18,51,11,47);
    line("O",1,12,24,12,45,17,48);
    line("T",1,21,25,21,54);
    line("O",1,8,53,22,60);
    line("T",1,22,58,50,44);
    // 板を開いたときにのみ見える暗い奥
    poly("j",22,24,49,11,49,44,22,57);
    line("H",2,23,54,48,42);
    function door(open){
      const left=open?36:22,hinge=left+13,y=24-(left-22)/2;
      const rot=open?swing*.32:0;
      const c=Math.cos(rot),s=Math.sin(rot);
      function pt(u,v){
        return [hinge+(u-13)*(c-s),y-6.5+(13-u)*(c+s)/2+v];
      }
      function panel(col,u,v,w,h){
        poly(col,...pt(u,v),...pt(u+w,v),...pt(u+w,v+h),...pt(u,v+h));
      }
      if(open&&swing>.1){
        const [a,b]=pt(0,0);
        poly("J",a-2,b-1,a,b,a,b+32,a-2,b+31);
        line("T",1,a-1,b,a-1,b+30);
      }
      panel("H",0,0,13,33);
      panel("O",1,0,11.7,32);
      line("T",1,...pt(1,31),...pt(1,1),...pt(11,1));
      panel("J",2.6,3.5,7.8,25.5);
      panel("O",3.5,5,6.5,23);
      line("H",1,...pt(3,13),...pt(3,4),...pt(9.5,4));
      line("T",1,...pt(4.6,8),...pt(4.6,17));
      line("J",1,...pt(7,20),...pt(7,25));
      line("T",1,...pt(4,29),...pt(10,29));
      line("J",1,...pt(1,32),...pt(13,32));
      const [x,v]=pt(open?2.3:10.7,11);
      line("j",4,x+1,v+1,x+1,v+10);
      line("H",4,x,v,x,v+9);
      line("G",2,x,v,x,v+9);
      line("Y",1,x,v,x,v+6);
      dot("W",x,v+1);
    }
    door(false);door(true);
    block("T","J","O",36,1,15,29,3,"H");
    rect("T",35,1,3,2);
    line("I",1,8,15,22,22,50,8);
    line("O",1,18,14,29,9,33,7);
    line("I",1,24,17,33,13);
    line("O",1,32,14,38,11,42,10);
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
return wardrobe_iso;
},
function(){
const stool_iso = (() => {
  // スツール　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", H: "#703422", J: "#9c4926", O: "#c36b32", T: "#e99147",
    I: "#ffc779", F: "#ffe6a9"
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
  function disk(top,side,x,y,rx,ry,h,slope=0) {
    for(let j=h;j>0;j--) oval(side,x,y+j,rx,ry,slope);
    oval(top,x,y,rx,ry,slope);
  }
  function draw(t,a) {
    const rock=pulse(t,3,10,12,18)-.76*pulse(t,13,21,23,31)+.37*pulse(t,27,35,36,43);
    const lift=Math.round(2*Math.abs(rock)),angle=-.1+.095*rock;
    const x=31+Math.round(1.6*rock),y=17-lift;
    function leg(u,v,m,n,near){
      const end=n-lift+Math.round(near?-1.3*Math.abs(rock):(m-31)*rock*.095);
      const start=v-lift+Math.round((u-31)*rock*.095);
      const dx=Math.round((42-v)*rock*.065);
      tube("HHJJOO",u+dx,start,4.3,m,end,4.15);
      oval("H",m,end+2,4.35,2.6,.14);
      line("J",5,u+dx,start,m,end);
      line(near?"T":"O",3,u+dx-1,start,m-1,end);
      line(near?"I":"T",1,u+dx-2,start,m-2,end-2);
    }
    // 奥二本と横木
    leg(16,21,10,47,false);
    leg(46,18,53,43,false);
    line("H",6,14,37-lift,50,33-lift);
    line("O",3,14,36-lift,50,32-lift);
    line("T",1,14,35-lift,50,31-lift);
    leg(34,28,37,57,true);
    // 座面の厚みと木目
    disk("J","H",x,y+1,26.2,13.9,6,angle);
    disk("O","J",x,y,26.55,13.8,4,angle);
    arc("O",2,x,y+4,25.9,13.45,1.85,3.12,angle);
    oval("T",x,y-.6,25.9,13.25,angle);
    arc("I",2,x,y,24.4,12.6,2.58,5.73,angle);
    arc("O",1,x,y,24.7,12.5,.28,2.93,angle);
    function grain(c,...p){
      curve(c,1,...p.map((v,i)=>i%2?y+v+angle*p[i-1]:x+v));
    }
    grain("O",-17,1,-7,-5,5,-5,15,-3);
    grain("I",-15,1,-4,-4,7,-4);
    grain("O",-10,4,-3,1,5,2);
    grain("I",2,6,9,2,17,3);
    grain("F",-22,-2,-16,-8,-6,-10);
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
return stool_iso;
},
function(){
const bench_iso = (() => {
  // ベンチ　12fps・64コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 10, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#282438", B: "#41455f", S: "#72778b", j: "#49212b",
    H: "#703422", J: "#9c4926", O: "#c36b32", T: "#e99147", I: "#ffc779",
    F: "#ffe6a9"
  };
  const ink = new Array(size*size);
  function dot(c,x,y) {
    ink[(Math.round(y)+oy)*size+Math.round(x)+ox]=c;
  }
  function at(x,y) {
    return ink[(Math.round(y)+oy)*size+Math.round(x)+ox];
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
    // 両端の鉄脚と背もたれの支柱
    for(const x of [8,44]){
      const y=43-(x-3)/2;
      line("D",5,x,y-15,x+1,y,x-1,y+12,x+2,y+13);
      line("B",2,x-1,y-15,x,y,x-2,y+11);
      line("D",5,x,y+1,x+11,y+6,x+15,y+19,x+11,y+20);
      line("B",2,x+9,y+8,x+13,y+18,x+11,y+19);
      line("S",1,x+9,y+8,x+11,y+14);
    }
    // 背板の二段と木目に沿って移動する光
    function glint(t0,x0,y0){
      if(t0<0||t0>34)return;
      const mid=t0*1.55-4;
      for(let j=1;j<=60;j++)for(let i=2;i<=63;i++){
        if(Math.abs(i-x0+(j-y0)*.21-mid) >3.4)continue;
        const c=at(i,j);
        if(c==="I")dot("F",i,j);
        if(c==="T")dot("I",i,j);
      }
    }
    for(const y of [17,26]){
      block("T","J","O",48,y-16,3,46,5.4,"H");
      rect("T",47,y-16,3,1);
      line("I",1,5,y+8,49,y-14);
      line("J",1,5,y+12,49,y-10);
      line("T",1,11,y+8,23,y+2);
      line("J",1,28,y+1,40,y-5);
      line("T",1,32,y-3,42,y-8);
      dot("H",8,y+10);dot("H",46,y-9);
    }
    glint(t,2,36);
    // 幅のある二枚の座板
    for(let i=0;i<2;i++){
      const x=47+7*i,y=24+3.5*i;
      block("T","J","O",x,y,6,46,4,"H");
      line("I",1,x-45,y+22.5,x-1,y+.5);
      line("O",1,x-36,y+20,x-17,y+10.5);
      line("I",1,x-11,y+9,x-3,y+5);
      line("H",1,x-40,y+30,x+6,y+7);
      rect("J",x-41,y+29,3,1);
    }
    glint(t-13,5,48);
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
return bench_iso;
},
function(){
const floorlamp_iso = (() => {
  // フロアランプ　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", H: "#7f391a", J: "#993d17", O: "#b56325",
    T: "#df9033", G: "#ffbc2c", Y: "#ffed68", I: "#ffd387", F: "#fff5c2"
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
    const power=pulse(t,7,14,47,57);
    // 真鍮の台、支柱
    disk("T","H",32,55,14.7,6.4,2);
    oval("G",32,54,14,5.9);
    oval("T",33,54,10.4,4.4);
    arc("I",1,32,54,13.4,5.3,2.12,4.35);
    oval("O",32,53,6.7,3.2);
    oval("I",32,52,5.4,2.45);
    rect("H",29,19,7,34);
    rect("O",30,19,5,34);
    rect("G",30,19,3,34);
    rect("I",31,19,1,34);
    // 楕円の上端から裾へ広がる布製の傘
    oval("J",32,26,22.45,10.5);
    oval("T",32,26,21.7,9.65);
    for(let j=0;j<=19;j++){
      const r=13.4+9*j/19;
      for(let i=Math.ceil(-r);i<=r;i++){
        const x=32+i,v=i/r;
        const y=8+j+Math.sqrt(1-v*v)*(6.4+3.5*j/19);
        const c=v<-.88?"T":v<-.62?"I":v<.25?"F":v<.63?"I":v<.87?"G":"O";
        const warmth=Math.abs(i)+Math.abs(y-25)*.44<25*power;
        const brightness=i*i+((y-29)*.8)**2;
        const lit=brightness<97?"W":brightness<214?"F":brightness<355?"Y":"G";
        line(warmth?lit:c,1,x,y-2,x,y);
      }
    }
    oval("T",32,8,13.7,6.9);
    oval("I",32,8,12.8,5.94);
    oval(power>.48?"Y":"T",32,8,11.5,4.95);
    oval(power>.68?"F":"O",32,7,10.6,3.8);
    arc("F",1,32,8,12.7,5.9,1.36,3.82);
    arc(power>.6?"G":"T",2,32,26,21.95,9.7,.06,3.08);
    arc("O",2,32,26,21.9,10.45,.09,3.04);
    arc("I",1,32,26,21.75,9.45,1.02,2.92);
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
return floorlamp_iso;
},
function(){
const mirror_iso = (() => {
  // 鏡　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#453049", B: "#365480", S: "#719eca", A: "#8fc3ee",
    C: "#cfedff", W: "#fcffff", H: "#703422", J: "#9c4926", O: "#c36b32",
    T: "#e99147", I: "#ffc779", F: "#ffe6a9", n: "#a6d8fa"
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
    // 斜めから見た木の額。左奥に厚みが見える
    for(let i=5;i>=0;i--){
      oval(i>3?"H":i?"J":"O",34-i,33-i*.62,19.9,27.9,-.45);
    }
    oval("J",34,33,19.55,27.5,-.45);
    oval("T",34,32.5,18.9,26.65,-.45);
    oval("O",34,33.5,17.3,25.15,-.45);
    arc("I",2,34,33,18.7,26.8,3.2,5.06,-.45);
    arc("F",1,34,33,18.4,26.45,3.47,4.01,-.45);
    arc("T",1,34,33,17.7,25.5,.23,1.41,-.45);
    oval("H",34,33,16.95,24.7,-.45);
    oval("B",34,33,16.1,23.75,-.45);
    // ガラス面に沿った青い陰と二筋の光
    const stripe=Math.round(22+1.62*(t-5));
    for(let x=19;x<=49;x++)for(let y=7;y<=59;y++){
      const u=(x-34)/15.35,v=(y-33+(x-34)*.45)/23.25;
      const d=u*u+v*v;
      if(d>1)continue;
      const b=x+Math.round(y*.54);
      let c=d>.87?"S":d>.73?"A":b<41?"C":b<51?"n":b<55?"C":b<68?"A":"n";
      if(v>.45&&d>.8)c="C";
      if(t>=5&&t<38&&d<.97){
        const k=b-stripe;
        if((k>=0&&k<=2)||(k>=6&&k<=8))c=k%6===2?"C":"W";
      }
      dot(c,x,y);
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
return mirror_iso;
},
function(){
const carpet_iso = (() => {
  // じゅうたん　12fps・56コマ
  const canvas = document.createElement("canvas");
  const size = 78, ox = 6, oy = 12;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1727", M: "#6e1231", E: "#961331", R: "#bc1d3b", P: "#d43847",
    J: "#9d4820", O: "#cb7131", G: "#f3b842", Y: "#fff3b6", I: "#fde38f"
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
  function draw(t,a) {
    const wave=Math.PI*(t-8)/12,strength=pulse(t,1,8,23,37);
    // 斜めの経糸と緯糸に沿った金縁。奥側は固定
    function point(u,v){
      const x=18+u-v,y=19+(u+v)/2;
      const rise=Math.max(0,u-14)*.151*strength*Math.sin(wave-x*.148);
      return [x,y+rise];
    }
    for(let i=-11;i<=11;i+=3){
      for(const end of [0,28]){
        const d=end?4:-4;
        line("J",2,...point(end,i),...point(end+d,i));
        line("I",1,...point(end,i),...point(end+d,i));
        dot("Y",...point(end+d,i));
      }
    }
    // 手前の縁を一列ずつ波打たせる
    for(let x=6;x<=58;x++){
      const min=Math.max(0,x-30),max=Math.min(28,x-6);
      for(let i=0;i<=2*(max-min);i++){
        const u=min+i*.5,v=18+u-x;
        const [,y]=point(u,v);
        const edge=Math.min(u,28-u,v+12,12-v);
        let c=(u+v<9||u-v>31)?"E":"R";
        if(edge<.9)c="M";
        else if(edge<2)c="O";
        else if(edge<3.35)c=u+v<15?"I":"G";
        else if(edge<4.6)c="M";
        else if(edge<5.7)c="P";
        if(i===0)dot("M",x,y+2);
        dot(i===2*(max-min)?"M":c,x,y+1);
        dot(c,x,y);
      }
    }
    for(const [u,v] of [[6,-1],[10,-6],[17,5],[21,-2]]){
      line("P",1,...point(u,v),...point(u+3,v));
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
return carpet_iso;
},
function(){
const television_iso = (() => {
  // テレビ　12fps・80コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#262137", B: "#343657", S: "#555c80", C: "#deefff",
    W: "#fffefd", R: "#fe5543", L: "#7cfb98", a: "#143478", b: "#1959be",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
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
    const power=pulse(t,5,11,58,66);
    function pt(x,y){return [8+x,29-x*.5+y];}
    // 左右の支え
    for(const u of [6,42]){
      const [x,y]=pt(u,28);
      poly("D",x-2,y-1,x+3,y-1,x+9,y+3,x+9,y+6,x+4,y+8,x-2,y+3);
      poly("B",x-2,y+1,x+2,y,x+8,y+4,x+5,y+6);
      line("S",1,x+2,y+1,x+5,y+3);
    }
    // 上面と狭い側面
    block("S","B","D",56,2,4,52,29,"K");
    line("S",1,5,29,5,56);
    line("B",1,10,31,59,6);
    line("S",1,10,57,57,33);
    line("B",1,...pt(22,27),...pt(29,27));
    const reflection=2*(t-16);
    for(let i=0;i<46;i++)for(let j=0;j<22;j++){
      const [x,y]=pt(i+3,j+3);
      const m=i+Math.round(j*.78);
      let c=m<14?"S":m<21?"B":m<24?"S":m>49?"B":"D";
      if(power&&Math.abs(j-10.5)<=power*11){
        c=m<12?"n":m<20?"d":m<42?"c":m<53?"b":"a";
        if(j===0||i===0)c="a";
        if(t>15&&t<51){
          const d=i+Math.round(j*.68)-reflection;
          if(d>=0&&d<=2)c=d===2?"C":"W";
        }
      }
      dot(c,x,y);
    }
    line(power?"L":"R",1,...pt(43,26),...pt(46,26));
  }
  return function(frame = 0) {
    const t = frame % 80;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/80);
    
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
return television_iso;
},
function(){
const fridge_iso = (() => {
  // 冷蔵庫　12fps・68コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 10, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#252036", D: "#38384c", B: "#51617f", S: "#7e92af", A: "#adc4dc",
    C: "#dcecf8", W: "#fffefa"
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
    const ease=pulse(t,7,19,34,49),open=.5-.5*Math.cos(ease*Math.PI);
    // 足、側面、冷凍室
    for(const [x,y] of [[17,51],[27,56],[44,48]])block("B","D","B",x,y,4,4,3);
    block("C","A","B",34,2,14,22,40,"S");
    poly("S",12,14,14,15,14,51,24,56,26,59,12,52);
    line("C",1,16,16,16,49);
    poly("S",12,49,26,56,26,60,12,53);
    line("B",1,12,52,26,59);
    line("W",1,14,12,34,2,46,8);
    rect("W",33,2,3,1);
    line("B",1,13,25,26,31,48,20);
    poly("D",26,32,48,21,48,48,26,59);
    line("S",1,28,58,48,48);
    poly("B",28,34,46,25,46,46,28,55);
    // 下扉のみ右の蝶番を軸に開く
    function door(lower){
      const rotation=lower?open*.295:0,h=lower?24:12;
      const y=lower?23:10;
      const c=Math.cos(rotation),s=Math.sin(rotation);
      function pt(u,v){
        return [50+(u-22)*(c-s),y+v+(22-u)*(c+s)/2];
      }
      function panel(color,u,v,w,d){
        poly(color,...pt(u,v),...pt(u+w,v),...pt(u+w,v+d),...pt(u,v+d));
      }
      const [x,v]=pt(0,0);
      poly("S",x-2,v-1,x,v,x,v+h,x-2,v+h-1);
      poly("A",x-2,v-1,48,y-1,50,y,x,v);
      panel("B",0,0,22,h);
      panel("C",0,.35,21,h-1.5);
      panel("W",1,.3,17.6,h-3);
      line("A",1,...pt(20,1),...pt(20,h-2),...pt(1,h-2));
      line("W",1,...pt(1,1),...pt(20,1));
      const [u,b]=pt(3,lower?4:3),len=lower?10:6;
      line("B",4,u+1,b,u+1,b+len);
      line("A",3,u,b,u,b+len);
      line("W",1,u,b,u,b+len-2);
    }
    door(false);door(true);
  }
  return function(frame = 0) {
    const t = frame % 68;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/68);
    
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
return fridge_iso;
},
function(){
const washer_iso = (() => {
  // 洗濯機　12fps・72コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2", A: "#abc2df",
    C: "#daefff", W: "#fffef9", L: "#7cf591", a: "#142957", b: "#21519f",
    c: "#217dcc", d: "#5ec2f4", n: "#addfff"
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
  function draw(t,a) {
    for(const [x,y] of [[11,47],[29,56],[51,45]])block("S","D","B",x,y,4,4,2);
    // 左側面、前板、洗剤入れとつまみ
    block("C","A","W",37,2,20,30,34,"S");
    line("W",2,9,17,37,3,55,12);
    rect("W",36,2,3,2);
    line("C",1,10,21,10,49,26,57);
    line("S",1,7,49,27,59,57,44);
    line("A",2,28,59,56,45);
    line("S",1,27,61,57,46);
    line("A",1,27,35,57,20);
    line("C",2,28,57,28,37);
    poly("S",29,27,38,22,38,27,29,32);
    poly("C",30,27,37,24,37,27,30,31);
    line("B",1,31,29,36,27);
    oval("B",42,23,3.2,3.6,-.48);
    oval("A",43,23,2.7,3.2,-.45);
    line("W",2,42,22,44,21);
    poly("B",47,18,55,14,55,19,47,23);
    rect("d",49,19,2,2);
    rect("L",52,17,2,2);
    // 斜めに見下ろす丸い扉と銀の縁
    const x=42,y=39.6,slope=-.44;
    oval("B",x-1,y,12.35,12.25,slope);
    oval("A",x,y,12.3,12.25,slope);
    arc("C",2,x,y,11.4,11.25,3.14,4.78,slope);
    arc("S",2,x,y,11.7,11.65,.19,1.98,slope);
    oval("B",x,y,10.65,11.1,slope);
    oval("a",x,y,9.7,10.2,slope);
    oval("b",x,y,8.8,9.2,slope);
    oval("c",x+1,y,7.5,8.2,slope);
    const u=Math.min(1,t/48),spin=2*Math.PI*u-Math.sin(u*2*Math.PI);
    function position(k,r){return [x+r*Math.cos(k),y+r*(1.02*Math.sin(k)+slope*Math.cos(k))];}
    for(let i=0;i<3;i++){
      const k=spin+2*i*Math.PI/3;
      const p=[...position(k,6.9),...position(k+.64,6.9)];
      line("a",4,...p);line("d",2,...p);
      for(let j=0;j<3;j++)dot("a",...position(k+1+j*.36,5.4));
    }
    oval("b",x,y,3.75,3.85,slope);
    oval("c",x,y-1,2.6,2.6,slope);
    arc("n",2,x,y,8.95,9.5,3.57,4.61,slope);
    arc("W",1,x,y,8.7,9.15,3.81,4.17,slope);
    line("C",2,53,31,53,34);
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
return washer_iso;
},
function(){
const bathtub_iso = (() => {
  // 浴槽　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 8;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#242034", B: "#4d587a", S: "#758bb4", A: "#a9c5e5", C: "#daeaff",
    W: "#fffefd"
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
  function curve(c,w,x,y,a,b,u,v,s,h) {
    if(h===undefined){s=u;h=v;u=(s+2*a)/3;v=(h+2*b)/3;a=(x+2*a)/3;b=(y+2*b)/3;}
    const p=[],n=Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(u-a,v-b)+Math.hypot(s-u,h-v))/2)+1;
    for(let i=0;i<=n;i++){
      const t=i/n,l=1-t;
      p.push(x*l**3+3*a*t*l*l+3*u*t*t*l+s*t**3,y*l**3+3*b*t*l*l+3*v*t*t*l+h*t**3);
    }
    line(c,w,...p);
  }
  function rim(c,edge,...p) {
    poly(c,...p);
    line(edge,1,...p,p[0],p[1]);
  }
  function draw(t,a) {
    // 短い脚を器の下に置く
    for(const [x,y] of [[13,38],[36,51],[52,46]]){
      rim("S","B",x,y-3,x+6,y,x+8,y+7,x+6,y+9,x,y+9,x-1,y+7);
      line("C",3,x+2,y+2,x+2,y+6);
      line("A",2,x+1,y+8,x+5,y+8);
    }
    // 右手前へ低くなる深い浴槽
    const rimY=u=>24+.365*u-4*Math.max(0,(-u-10)/20)**2;
    function bowl(c,r,w,drop,base=0){
      for(let i=Math.ceil(-r);i<=r;i++){
        const h=w*Math.sqrt(Math.max(0,1-(i/r)**2));
        const v=rimY(i)+drop+base*i;
        line(c,1,32+i,v-h,32+i,v+h);
      }
    }
    for(let j=18;j>=0;j--){
      const r=29.6-7*(j/18)**1.45;
      bowl(j>16?"B":j>13?"S":j>8?"A":"C",r,13.9-j*.16,j,-j*.004);
    }
    poly("W",5,20,15,27,28,32,44,39,52,41,44,46,36,47,25,44,16,39,9,32);
    curve("C",3,12,35,24,45,37,48);
    curve("S",1,16,41,27,50,41,51);
    bowl("S",30.15,14,2);
    bowl("W",30.35,14,0);
    bowl("C",29.2,12.6,.3);
    bowl("B",26.65,10.9,-.45);
    bowl("S",25.4,10,.3);
    bowl("A",24.3,8.85,1.4);
    bowl("C",22.6,7.2,3);
    bowl("W",17.35,4.6,5.1,-.04);
    for(let i=-29;i<=29;i++){
      const r=rimY(i)+Math.sqrt(1-(i/29.5)**2)*13.9;
      const h=rimY(i)+Math.sqrt(Math.max(0,1-(i/26.7)**2))*10;
      line("C",1,32+i,h,32+i,r);
      if(i< -12||i>18)dot("W",32+i,r-1);
      dot("A",32+i,r+1);
    }
    if(t<44){
      const u=-27+Math.round(1.22*t),x=32+u;
      const y=Math.round(rimY(u)+12.5*Math.sqrt(1-(u/29.7)**2));
      line("A",1,x-2,y,x+2,y);
      line("A",1,x,y-2,x,y+2);
      line("W",1,x-1,y,x+1,y);line("W",1,x,y-1,x,y+1);
      if(u> -19&&u<20)line("W",2,x-4,y-2,x,y);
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
return bathtub_iso;
}
]);
