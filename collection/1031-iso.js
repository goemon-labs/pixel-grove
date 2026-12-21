window.pixelBatch("1031-iso",[
function(){
const ambulance_iso = (() => {
  // 救急車　12fps・36コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", M: "#86122b", E: "#c21734", R: "#fc3342",
    P: "#ff8478", G: "#ffb91d", Y: "#ffec76", a: "#122545", b: "#125195",
    c: "#178ada", d: "#54c4f7", n: "#9ceeff"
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
    const phase=t%12;
    oval("D",54,44,6.7,6.4,.25);
    poly("D",2,28,19,20,61,40,57,48,44,55,3,36);
    poly("C",2,14,5,10,20,3,49,17,56,31,62,36,62,44,44,53,2,32);
    poly("W",3,12,19,4,48,18,34,27);
    poly("A",33,27,49,18,55,31,62,36,62,43,44,52,42,41);
    panel("C",3,14,30,19,.5);
    panel("W",4,14,29,3,.5);
    for(const x of [5,16]){
      const y=18+(x-5)/2;
      panel("a",x,y,10,9,.5);
      panel("c",x+1,y+1,8,7,.5);
      panel("d",x+1,y+1,8,3,.5);
      line("n",1,x+2,y+5,x+4,y+3);
      line("b",1,x+5,y+9,x+8,y+9);
    }
    panel("S",27,27,1,18,.5);
    poly("a",29,29,33,31,39,43,29,38);
    poly("c",30,31,33,32,37,41,30,37);
    line("d",2,31,35,33,34);
    poly("a",34,29,48,21,55,32,41,41);
    poly("b",36,29,48,23,53,32,42,38);
    poly("c",36,29,48,23,49,27,39,34);
    line("d",2,38,29,47,25);
    poly("W",40,41,55,33,61,36,45,45);
    poly("C",38,42,41,41,45,45,45,51,38,48);
    panel("R",2,26,42,3,.5);
    panel("E",44,47,18,2);
    panel("S",2,32,42,4,.5);
    panel("B",44,53,18,3);
    panel("D",49,45,9,4);
    panel("G",44,45,5,4);
    panel("Y",44,45,4,3);
    panel("Y",58,38,4,3);
    panel("S",50,46,6,1);
    for(const [x,y] of [[12,38],[36,50]]){
      oval("K",x+1,y,6.9,7.6,.3);
      oval("B",x,y,6.1,7.1,.3);
      oval("D",x-1,y,5.55,6.7,.3);
      ball("BSAACW",x-1,y,3.7,4.5,.28);
      for(let i=0;i<3;i++){
        const q=2*a+i*2*Math.PI/3;
        dot("D",x-1+2*Math.cos(q),y+2.65*Math.sin(q)+.56*Math.cos(q));
      }
      dot("W",x-1,y);
    }
    function beacon(x,y,w,on) {
      block(on?"Y":"P",on?"R":"E",on?"Y":"M",x,y,6,w,4);
      if(on){
        line("R",1,x-w,y+w/2,x,y,x+6,y+3);
        line("W",2,x-w+3,y+w/2,x+2,y+2);
      }
      panel(on?"W":"R",x+6-w,y+1+(6+w)/2,w+1,2);
      panel("R",x-w,y+w/2+3,6,1,.5);
    }
    beacon(15,3,8,phase>=6&&phase<10);
    beacon(42,13,12,phase<4);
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
return ambulance_iso;
},
function(){
const fireengine_iso = (() => {
  // 消防車　12fps・32コマ
  const canvas = document.createElement("canvas");
  const size = 82, ox = 9, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", M: "#86122b", E: "#c21734", R: "#fc3342",
    P: "#ff8478", G: "#ffb91d", Y: "#ffec76", I: "#ffdf9e", X: "#3bd7bf",
    a: "#122545", b: "#125195", c: "#178ada", d: "#54c4f7", n: "#9ceeff"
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
    const flash=t%16,lit=flash<4||flash>=6&&flash<=8;
    oval("D",55,45,6.1,6.2,.25);
    block("R","M","E",20,19,42,18,8);
    panel("B",2,33,43,3,.5);
    panel("S",44,54,19,3);
    block("P","R","E",20,4,25,18,25,"M");
    panel("E",2,28,26,3,.5);
    panel("P",3,15,24,1,.5);
    // 後部の銀の収納とポンプ。
    panel("M",4,17,14,15,.5);
    for(let j=0;j<6;j++)panel(j%2?"S":"A",5,19+2*j,12,2,.5);
    panel("C",6,20,10,1,.5);
    panel("D",19,25,8,14,.5);
    ball("BSACW",23,31,3.4,3.7,.25);
    oval("R",23,31,1.25);
    rect("G",20,35,2,3);
    rect("X",23,36,2,3);
    rect("P",26,38,1,3);
    // 前の乗員室と左右のライト。
    poly("E",28,26,46,17,57,23,62,31,62,48,44,55,28,47);
    poly("R",29,26,41,32,44,41,44,52,29,45);
    poly("P",28,26,45,17,57,23,40,32);
    poly("a",41,33,57,25,61,31,61,37,45,45);
    poly("b",43,34,57,27,59,31,59,36,46,42);
    poly("c",43,34,57,27,58,31,45,38);
    line("d",1,45,34,54,29);
    line("a",1,51,29,54,40);
    poly("a",30,30,40,35,43,44,30,39);
    panel("c",31,32,8,7,.5);
    panel("d",31,32,8,3,.5);
    line("n",2,32,36,35,34);
    panel("I",29,40,15,2,.5);
    panel("G",44,47,18,2);
    panel("D",48,47,10,5);
    panel("B",49,48,8,1);
    panel("Y",44,49,4,3);
    panel("W",58,42,4,3);
    panel("S",44,53,19,3);
    panel("B",2,36,26,3,.5);
    panel("A",2,36,26,1,.5);
    for(const [x,y] of [[12,38],[37,51]]) {
      oval("K",x+1,y,7,7.9,.26);
      oval("B",x,y,6.4,7.15,.3);
      oval("D",x-1,y,5.8,6.6,.3);
      ball("BSAAC",x-1,y,3.75,4.4,.25);
      rect("R",x-2,y-1,3,3);
      for(const k of [-1,1])dot(k>0?"W":"A",x-1+2.4*k*Math.cos(2*a),y+2.8*k*Math.sin(2*a));
    }
    // はしごは奥の桁と手前の桁の間に横材を渡す。
    line("B",4,12,3,40,17);
    line("C",2,12,2,40,16);
    poly("D",12,4,39,18,30,23,3,9);
    for(let i=0;i<7;i++) {
      const x=12+i*4,y=4+i*2;
      line("S",2,x,y,x-9,y+4);
      line("C",1,x,y-1,x-9,y+3);
    }
    line("D",4,2,9,31,24);
    line("W",2,2,8,31,23);
    block(lit?"W":"P",lit?"R":"E",lit?"Y":"M",48,16,6,12,5);
    panel(lit?"W":"R",42,26,12,2);
    if(lit)spark("W",46,23,flash<4?3:1);
  }
  return function(frame = 0) {
    const t = frame % 32;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/32);
    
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
return fireengine_iso;
},
function(){
const patrolcar_iso = (() => {
  // パトカー　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 13;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", M: "#86122b", E: "#c21734", R: "#fc3342",
    P: "#ff8478", H: "#733828", G: "#ffb91d", Y: "#ffec76", I: "#ffdf9e",
    b: "#125195", c: "#178ada", d: "#54c4f7"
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
    const bounce=Math.round(.7*Math.sin(2*a));
    function face(c,...p){poly(c,...p.map((v,i)=>i%2?v+bounce:v));}
    function edge(c,w,...p){line(c,w,...p.map((v,i)=>i%2?v+bounce:v));}
    oval("D",53,42,5.8,6,.13);
    face("D",2,21,18,14,60,31,62,38,59,43,44,51,2,31);
    face("B",2,23,43,42,61,35,61,40,44,49,2,28);
    face("C",2,18,18,10,54,26,61,31,62,35,45,45,2,24);
    face("W",2,18,18,10,54,26,61,31,45,39);
    face("R",2,18,7,20,7,25,2,23);
    edge("P",1,3,19,6,20);
    face("W",9,20,17,10,30,4,41,10,51,26,35,35,10,24);
    face("C",16,10,29,4,41,10,27,18);
    face("D",9,20,17,11,27,16,35,33);
    face("b",12,20,17,13,20,15,20,24);
    face("c",22,16,26,18,32,29,22,25);
    edge("d",2,23,19,26,20,28,23);
    edge("c",1,14,19,18,15);
    face("D",29,18,42,11,52,25,37,33);
    face("b",31,19,42,13,50,24,38,31);
    face("c",31,19,42,13,46,18,36,27);
    edge("d",2,34,20,42,15);
    edge("C",2,28,18,36,32);
    edge("A",1,37,34,52,26,60,31);
    edge("B",1,15,26,18,27);
    edge("B",1,23,30,27,32);
    edge("S",1,21,27,21,38);
    edge("S",2,16,38,32,46);
    face("D",45,40,61,32,62,39,44,48);
    panel("B",46,44+bounce,15,2);
    panel("D",46,45.5+bounce,15,4);
    panel("G",44,39+bounce,5,4);
    panel("I",45,39+bounce,4,3);
    panel("G",57,33+bounce,5,4);
    panel("Y",57,33+bounce,4,3);
    panel("S",50,39+bounce,6,1);
    block("P","E","M",32,3+bounce,6,15,4);
    panel("R",23,14+bounce,16,2);
    const x=21+Math.round(13*(1-Math.abs(t%16-8)/8)),y=14+bounce-(x-21)/2;
    oval("Y",x,y,2.75,2.35,-.2);
    spark("W",x,y,1);
    for(const [u,v] of [[11,33],[36,45]]) {
      oval("K",u+1,v,7.1,7.4,.29);
      oval("D",u,v,6.1,6.95,.29);
      oval("B",u-1,v,4.55,5.3,.29);
      ball("SAACW",u-1,v,3.65,4.55,.26);
      oval("S",u-1,v,1.6,1.85,.22);
      dot("W",u-2,v-1);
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
return patrolcar_iso;
},
function(){
const motorcycle_iso = (() => {
  // オートバイ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 79, ox = 8, oy = 5;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", M: "#86122b", E: "#c21734", R: "#fc3342",
    P: "#ff8478", O: "#ca7026", Y: "#ffec76"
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
  function draw(t,a) {
    const f=pulse(t,4,10,12,19)+.6*pulse(t,25,31,32,38),h=Math.round(2*f);
    for(const [x,y] of [[12,32],[49,50]]) {
      oval("K",x+2,y-1,10.6,11.4,.39);
      oval("B",x+3,y-1,9.6,10.7,.4);
      oval("D",x,y,10,11.4,.41);
      oval("S",x,y,7.1,8.6,.4);
      oval("B",x,y,5.9,7.3,.4);
      for(let j=0;j<5;j++){
        const r=2*a+j*2*Math.PI/5;
        line("A",1,x,y,x+6.1*Math.cos(r),y+7.2*Math.sin(r)+2.4*Math.cos(r));
      }
      ball("DBSA",x,y,3.3,3.5);
    }
    line("D",5,44,22,50,50);
    line("S",3,44,22,49,50);
    line("C",1,45,32,48,47);
    line("B",4,13,31,30,42,40,28+h);
    line("S",1,14,30,28,38);
    poly("D",7,19+h,18,14+h,44,24+h,41,35+h,34,45+h,24,43+h,20,32+h);
    poly("E",6,19+h,20,20+h,30,26+h,24,32+h,13,27+h);
    line("R",2,9,22+h,21,27+h);
    tube("DDBS",8,16+h,4,15,16+h,4.6,22,22+h,4,30,24+h,4);
    line("B",3,6,17+h,17,18+h,21,23+h,29,26+h);
    line("S",1,7,14+h,15,14+h,21,18+h);
    rect("O",6,20+h,4,2);
    // エンジンの放熱板とタンク
    for(let i=0;i<3;i++)panel("A",26,29+3*i+h,12,2,.38);
    ball("BSAAC",30,39+h,6.2,5.7,.32);
    oval("S",30,39+h,3.5,3.4);
    ball("MERRP",33,24+h,10.4,7.7,.14);
    line("W",2,27,21+h,31,19+h,34,19+h);
    arc("E",2,34,24+h,9,7,.28,2.62,.14);
    // 二本のハンドルとライト
    line("D",4,35,18+h,41,7+h,51,7+h);
    line("S",2,34,17+h,41,7+h,49,7+h);
    line("D",4,44,17+h,34,9+h,24,13+h);
    line("A",1,32,9+h,35,9+h,43,16+h);
    line("B",2,24,12+h,30,10+h);
    tube("DBSA",43,18+h,6,47,21+h,6.1);
    oval("D",50,22+h,5.75,6.85,-.32);
    ball("OYYW",51,22+h,4.48,5.32,-.33);
    const k=Math.round(f);
    curve("B",4,32,40+k,34,56+k,14,42+k,6,38+k);
    tube("BSAAC",5,37+k,3,22,46+k,3.7);
    line("W",1,5,35+k,23,44+k);
    oval("D",5,37+k,2.32,3.15,-.27);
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
return motorcycle_iso;
},
function(){
const bullettrain_iso = (() => {
  // 新幹線　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 13;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", Y: "#ffec76", a: "#101e4a", b: "#103b98",
    c: "#166bdf", d: "#52b6f6"
  };
  const ink = new Array(size*size);
  function panel(c,x,y,w,h,s=-.5) {
    for(let i=0;i<w;i++) rect(c,x+i,Math.round(y+i*s),1,h);
  }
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
  function oval(c,x,y,rx,ry=rx,slope=0) {
    for(let i=Math.ceil(x-rx);i<=x+rx;i++){
      const h=ry*Math.sqrt(Math.max(0,1-((i-x)/rx)**2)),v=y+(i-x)*slope;
      for(let j=Math.ceil(v-h);j<=v+h;j++) dot(c,i,j);
    }
  }
  function draw(t,a) {
    for(const [x,y] of [[9,32],[17,36],[32,43],[40,47]]) {
      oval("D",x+1,y,4.65,5,.23);
      oval("B",x,y,4,4.4,.32);
      oval("S",x,y,2.75,3,.34);
      dot("C",x+Math.round(2*Math.cos(4*a)),y+Math.round(2*Math.sin(4*a)));
    }
    // 短い客室の屋根から長い鼻へつながる曲面。
    poly("C",46,24,50,27,54,35,47,35);
    poly("B",2,15,21,6,59,38,62,45,58,49,48,51,2,29);
    poly("C",2,12,6,8,18,3,23,4,40,13,46,19,54,32,62,40,62,45,55,48,48,47,2,26);
    poly("W",4,12,17,5,22,5,39,13,46,21,52,32,61,40,61,43,54,44,39,34,32,26);
    poly("A",3,22,31,36,47,42,62,42,62,46,56,48,47,47,3,26);
    poly("b",2,21,37,38,53,44,39,41,2,24);
    line("c",1,3,20,35,36,48,41);
    for(const x of [5,12,20]){
      const y=14+(x-5)*.5;
      if(x===20){
        panel("S",19,y-2,8,14,.5);
        panel("C",20,y-2,6,12,.5);
        panel("b",20,y+6,6,2,.5);
      }
      panel("a",x,y,5,6,.5);
      panel("c",x+1,y+1,3,3,.5);
    }
    poly("a",28,21,35,22,40,32,29,27);
    poly("b",30,23,34,24,37,29,31,26);
    poly("a",34,19,40,16,45,19,49,29,44,32);
    poly("b",36,20,41,18,45,21,48,27,45,29);
    line("c",2,39,20,44,21,46,25);
    line("C",2,6,12,19,6,34,13);
    line("C",1,48,22,54,33,61,40);
    line("W",2,42,32,53,39,59,40);
    line("Y",2,51,39,55,40);
    line("S",1,45,47,55,49,61,46);
    for(let x=4;x<51;x++)for(let y=13;y<=31;y++){
      const d=x+Math.round((y-10)*.42)-56+Math.round(2.4*(t%24));
      if(d>=0&&d<=2&&y<19+(x-3)*.5&&(at(x,y)==="c"||at(x,y)==="b"||at(x,y)==="a"))dot(d===2?"C":"W",x,y);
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
return bullettrain_iso;
},
function(){
const jetliner_iso = (() => {
  // 旅客機　12fps・48コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 7, oy = 14;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", R: "#fc3342", Y: "#ffec76", a: "#122545",
    b: "#125195", c: "#178ada", d: "#54c4f7", n: "#9ceeff"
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
    const flex=Math.round(1.5*Math.sin(a));
    // 機体の向こう側。翼の後退角に合わせてエンジンを置く。
    poly("B",23,22,37,3-flex,43,5-flex,45,29,37,33);
    poly("A",26,21,37,2-flex,42,4-flex,43,30,34,30);
    poly("C",31,22,40,3-flex,42,4-flex,42,25);
    line("b",2,37,3-flex,42,5-flex);
    tube("BSACW",42,15,4.1,49,18,4.8);
    oval("B",51,19,2.5,3.75,-.2);
    poly("a",9,14,12,5,20,4,23,6,18,18);
    line("c",2,13,13,20,5);
    // 丸い鼻先と青い垂直尾翼。
    tube("BSAACWW",11,16,4.6,22,22,7.5,47,34.5,8.3,55,39,6.6,60,42,3.3);
    poly("C",11,16,17,14,47,28,54,34,46,30);
    line("W",2,18,14,44,27);
    poly("b",9,16,5,2,11,2,23,18,18,20);
    poly("c",10,15,7,3,10,3,21,17);
    line("d",1,7,3,11,4,15,9);
    poly("B",4,22,14,15,21,18,10,25,4,24);
    poly("W",3,21,14,15,19,17,9,23);
    panel("c",17,22,32,2,.5);
    for(let x=18;x<=42;x+=5){
      panel("a",x,17+(x-18)/2,3,5,.5);
      rect("d",x+1,18+(x-18)/2,1,2);
    }
    panel("B",46,31,4,8,.5);
    panel("C",47,33,2,5,.5);
    poly("a",51,34,57,35,62,40,57,40,51,38);
    line("c",1,52,35,56,36,60,39);
    line("A",1,51,42,57,44,60,44);
    // 手前の翼と、胴体の下に出る吸気口。
    tube("BSACWW",28,39,5.7,38,44,5.9);
    oval("B",40,45,4.2,5.1,-.3);
    oval("a",41,45,2.7,3.8,-.24);
    line("S",1,40,43,41,47);
    poly("B",25,27,44,35,12,51+flex,3,48+flex,3,45+flex);
    poly("A",26,27,43,34,11,49+flex,3,47+flex);
    poly("C",26,27,39,32,8,48+flex,3,46+flex);
    line("W",2,6,45+flex,26,28);
    line("b",2,4,46+flex,11,49+flex);
    rect("R",3,45+flex,4,3);
    if(t%24<5)spark("Y",5,46+flex,2);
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
return jetliner_iso;
},
function(){
const containership_iso = (() => {
  // コンテナ船　12fps・60コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 9, oy = 11;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", M: "#86122b", E: "#c21734", R: "#fc3342",
    P: "#ff8478", H: "#733828", O: "#ca7026", G: "#ffb91d", Y: "#ffec76",
    F: "#fff2ce", V: "#154336", N: "#237942", U: "#4db349", X: "#3bd7bf",
    a: "#152350", b: "#25477d", c: "#2878c0", d: "#54c4f7"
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
  function draw(t,a) {
    const h=Math.round(.72*Math.sin(a)),p=Math.round(1-Math.cos(a));
    const lift=x=>h-(x>=42&&p>=1?1:0)-(x>=51&&p===2?1:0);
    function hull(c,...pts) {
      poly(c,...pts.map((v,i)=>i%2?v+lift(pts[i-1]):v));
    }
    hull("M",2,27,18,20,62,36,58,47,49,57,39,60,9,45,5,40);
    hull("E",3,29,42,42,61,37,56,47,48,55,40,57,8,41);
    hull("R",4,31,39,44,52,47,46,55,39,55,9,40);
    hull("a",2,24,18,16,62,34,60,44,48,50,39,51,4,34);
    hull("b",2,25,39,43,49,42,62,33,60,39,48,47,39,48,3,31);
    hull("A",2,24,18,16,48,28,62,33,50,40,39,42);
    hull("S",4,24,18,18,58,33,49,38,39,40);
    function box(x,y,u,v,w,ramp) {
      block(ramp[0],ramp[1],ramp[2],x,y+lift(x),u,v,w,"D");
      for(let i=2;i<u-1;i+=3)rect(ramp[3],x-v+i,y+lift(x)+(v+i)/2+1,1,w-2);
    }
    // 船尾の白い船橋、窓に明かりがともる。
    block("W","C","A",15,7+h,9,12,15);
    panel("B",5,19+h,8,5,.5);
    panel("C",8,20+h,2,6,.5);
    panel("S",13,21+h,10,5);
    block("W","S","B",15,4+h,10,13,8);
    for(let i=0;i<2;i++){
      const on=t>=12&&t<43;
      const x=3+4*i,y=12+2*i+h;
      panel("a",x,y,4,6,.5);
      panel(on?"G":"c",x,y+1,3,4,.5);
      panel(on?"F":"d",x,y+1,3,2,.5);
      panel("a",13+i*5,16-2*i+h,3,4);
      panel("c",13+i*5,16-2*i+h,2,3);
    }
    block("A","S","B",15,1+h,5,5,5);
    rect("B",14,h,3,5);
    box(31,16,10,14,8,"XVNU");
    box(42,21,10,14,8,"YOHG");
    box(53,27,5,9,5,"PREM");
    box(31,8,10,14,8,"PERM");
    box(42,13,10,14,8,"dcab");
    hull("b",36,41,49,39,62,32,61,40,50,46,39,47);
    hull("A",36,40,48,38,62,31,62,33,49,40,38,42);
    for(const x of [13,20])panel("C",x,34+h+(x-13)/2,4,2,.5);
    oval("D",53,40+lift(53),1.9,1.7);
    dot("C",52,40+lift(53));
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
return containership_iso;
},
function(){
const rowboat_iso = (() => {
  // 手こぎボート　12fps・54コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", j: "#49212b", H: "#703422", J: "#9c4926", O: "#c36b32",
    T: "#e99147", I: "#ffc779", F: "#ffe6a9"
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
  function draw(t,a) {
    const roll=Math.sin(a);
    const rock=(...p)=>p.map((v,i)=>i%2?v+Math.round(2.3*roll*(p[i-1]-31)/30):v);
    function plank(c,...p){poly(c,...rock(...p));}
    function seam(c,w,...p){line(c,w,...rock(...p));}
    // 舷側の板ごとに船首に向かって反り上げる。
    plank("H",2,18,14,9,46,17,62,37,57,51,46,54,29,52,14,44,6,34);
    plank("J",2,20,22,32,38,38,62,37,56,48,45,51,30,49,15,42,6,32);
    plank("O",2,20,24,31,40,38,61,37,56,43,45,45,29,42,12,35,5,29);
    seam("H",2,6,33,15,39,29,46,43,49,56,47);
    seam("T",1,5,30,14,36,28,43,44,46,57,44);
    seam("H",1,4,26,14,33,29,40,45,43,58,42);
    plank("T",2,18,17,9,30,10,43,16,55,26,62,36,62,39,45,41,31,38,13,30,2,22);
    plank("I",2,18,17,9,30,11,43,17,55,26,62,36,48,39,34,36,15,29);
    plank("H",6,19,18,12,30,13,41,18,52,27,58,35,45,36,33,33,18,27);
    plank("J",9,20,19,14,29,15,41,20,51,28,57,34,44,35,32,32,20,27);
    plank("O",12,22,20,19,30,19,43,25,52,33,44,35,33,32,20,27);
    seam("H",1,14,22,28,24,46,34);
    seam("H",1,23,21,32,23,50,33);
    seam("j",1,9,18,19,13,30,14,42,19,52,28);
    // 幅の違う二枚の腰掛け。
    for(const [x,y,w] of [[13,24,15],[31,33,13]]) {
      plank("H",x,y,x+w,y-w/2,x+w+6,y+3-w/2,x+6,y+5);
      plank("T",x,y-1,x+w,y-w/2-1,x+w+6,y+2-w/2,x+6,y+2);
      seam("I",1,x,y-1,x+w,y-w/2-1,x+w+6,y+2-w/2);
    }
    seam("F",1,2,18,16,10,26,10);
    seam("T",2,32,37,45,40);
    seam("I",2,4,20,16,28,33,36,48,39,60,37);
    seam("F",1,7,22,17,28,33,35);
    seam("j",1,61,38,57,49);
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
return rowboat_iso;
},
function(){
const mobilecrane_iso = (() => {
  // クレーン車　12fps・66コマ
  const canvas = document.createElement("canvas");
  const size = 83, ox = 8, oy = 9;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b", A: "#98b0d6",
    C: "#dcf1ff", W: "#fffef9", H: "#793310", J: "#aa5128", O: "#cb7216",
    T: "#f79917", G: "#ffc516", Y: "#ffed64", a: "#122545", c: "#178ada",
    d: "#54c4f7", n: "#9ceeff"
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
  function draw(t,a) {
    const drop=Math.round(12*pulse(t,5,25,32,54));
    line("D",2,57,5,57,16+drop);
    line("S",1,57,6,57,16+drop);
    oval("D",48,50,6.6,6.7,.32);
    block("G","D","B",15,28,39,13,8);
    panel("B",2,40,40,3,.5);
    panel("S",41,59,14,2);
    // 旋回体と運転席
    block("A","B","D",18,21,21,14,12,"D");
    block("Y","T","O",15,20,18,12,12,"J");
    panel("J",5,31,7,5,.5);
    for(let j=0;j<2;j++)panel("B",5,31+2*j,7,1,.5);
    poly("O",26,35,38,28,49,34,54,42,54,54,41,60,26,51);
    poly("G",26,35,36,40,41,49,41,57,26,50);
    poly("Y",26,35,39,28,49,33,36,40);
    poly("a",28,38,36,42,39,50,28,45);
    poly("c",29,40,35,43,37,48,29,44);
    line("n",2,30,43,32,41);
    poly("a",37,41,49,35,53,42,41,49);
    poly("c",39,41,48,37,51,42,42,47);
    line("d",2,40,42,48,38);
    panel("D",43,52,10,4);
    panel("W",41,51,4,3);
    panel("W",51,46,3,3);
    panel("A",41,56,14,2);
    for(const [x,y] of [[9,43],[21,49],[35,56]]) {
      oval("K",x+1,y,6.7,7.1,.3);
      oval("D",x,y,5.7,6.5,.3);
      ball("BSAACW",x-.8,y,3.7,4.5,.29);
      oval("B",x-1,y,1.4,1.6);
    }
    // 太いブームと先端の滑車。
    line("H",10,20,32,51,6);
    line("O",8,20,31,51,5);
    line("G",7,19,29,51,4);
    line("Y",2,18,27,49,3);
    line("J",2,39,10,44,16);
    line("W",1,42,9,48,4);
    tube("HTGG",11,30,6.5,18,29,7.35);
    oval("H",15,32,5,5.6,.29);
    ball("BSACW",15,32,4.2,4.65,.26);
    ball("BSAACW",53,5,4.9,4.35);
    const v=15+drop;
    poly("D",53,v,61,v,61,v+4,58,v+8,55,v+7,53,v+3);
    panel("G",54,v+1,7,3,.22);
    line("D",2,56,v+1,59,v+4);
    curve("D",3,57,v+7,56,v+15,63,v+14,63,v+10);
    curve("A",1,57,v+8,57,v+14,62,v+13,62,v+11);
  }
  return function(frame = 0) {
    const t = frame % 66;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/66);
    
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
return mobilecrane_iso;
},
function(){
const van_iso = (() => {
  // ワゴン車　12fps・66コマ
  const canvas = document.createElement("canvas");
  const size = 81, ox = 8, oy = 10;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#7386aa", A: "#9eb1c9",
    C: "#cfddeb", W: "#fffef9", M: "#86122b", R: "#fc3342", P: "#ff8478",
    G: "#ffb91d", Y: "#ffec76", a: "#122545", b: "#125195", c: "#178ada",
    d: "#54c4f7", n: "#9ceeff"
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
  function draw(t,a) {
    const open=pulse(t,4,19,35,53),pull=Math.round(pulse(t,3,6,51,55));
    oval("D",55,46,6.2,6.5,.2);
    poly("D",2,15,5,11,19,4,47,17,55,30,61,35,62,45,45,55,2,33);
    poly("S",2,15,5,11,19,4,47,17,55,30,61,35,62,42,45,52,2,31);
    poly("C",3,14,5,11,19,4,47,18,56,32,61,35,46,44,43,43,3,23);
    poly("W",6,12,19,5,45,18,32,25);
    panel("A",3,15,31,16,.5);
    panel("C",3,15,31,2,.5);
    panel("a",4,17,10,9,.5);
    panel("b",4,18,9,7,.5);
    panel("c",5,18,8,5,.5);
    line("n",1,5,21,7,19);
    rect("R",2,24,2,6);
    rect("P",3,24,1,3);
    panel("D",14,22,14,21,.5);
    panel("B",15,23,12,5,.5);
    panel("K",17,25,11,16,.5);
    panel("S",15,42.5,13,2,.5);
    poly("a",29,30,34,32,40,43,29,39);
    poly("c",30,32,34,34,38,41,30,38);
    line("d",2,31,36,33,34);
    panel("B",30,41,4,1,.5);
    poly("a",34,28,47,21,55,32,42,40);
    poly("b",36,29,47,23,53,32,42,38);
    poly("c",36,29,47,23,50,27,39,34);
    line("d",2,38,29,46,25);
    poly("W",42,41,55,33,61,36,47,43);
    panel("A",45,45,17,6);
    panel("D",49,44,9,4);
    panel("Y",45,45,4,3);
    panel("Y",58,38,4,3);
    panel("B",45,51,17,3);
    panel("S",47,50,13,1);
    panel("B",2,32,43,4,.5);
    // 引き戸は車体の傾きに沿って後ろへ滑る。
    const x=14-Math.round(11*open),y=21+pull-Math.round(5.5*open);
    panel("D",x,y,15,21,.5);
    panel("A",x+1,y+1.5,13,19,.5);
    panel("C",x+1,y+1.5,13,2,.5);
    panel("a",x+1,y+3.5,13,10,.5);
    panel("c",x+2,y+5,11,8,.5);
    panel("b",x+2,y+11,11,2,.5);
    line("d",2,x+3,y+9,x+6,y+6);
    line("n",1,x+5,y+11,x+8,y+7);
    panel("B",x+9,y+18,4,1,.5);
    panel("S",x+1,y+19.5,13,1,.5);
    for(const [u,v] of [[11,36],[37,49]]){
      oval("K",u+1,v,7.2,7.7,.27);
      oval("B",u,v,6.6,7.35,.28);
      oval("D",u-1,v,6,6.7,.28);
      ball("BSAACW",u-1,v,4.1,4.9,.28);
      line("S",1,u-1,v-3,u-1,v+3);
      line("S",1,u-4,v-1,u+2,v+1);
      oval("B",u-1,v,1.6,1.5);
    }
  }
  return function(frame = 0) {
    const t = frame % 66;
    ink.fill("");
    ctx.clearRect(0, 0, size, size);
    draw(t, 2*Math.PI*t/66);
    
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
return van_iso;
}
]);
