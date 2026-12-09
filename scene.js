// An orthographic, hand-built industrial waterfront. All coordinates are in model space.
const waterfront = (() => {
  const canvas = document.querySelector('#art'), ctx = canvas.getContext('2d');
  const project = ([x,y,z=0]) => [x-y,(x+y)*0.47-z];
  const light='#f6ddad', aqua='#8bb7f2', teal='#2262af', navy='#1c466f', coral='#ee895c';
  function polygon(points,fill,stroke){
    ctx.beginPath();
    points.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...project(p)));
    ctx.closePath();ctx.fillStyle=fill;ctx.fill();
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.65;ctx.stroke()}
  }
  function line(points,color,width=1){
    ctx.beginPath();points.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...project(p)));
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
  }
  function box(x,y,z,w,d,h,top,left,right){
    const X=x+w,Y=y+d,Z=z+h;
    polygon([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],left);
    polygon([[X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z]],right);
    polygon([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],top);
  }
  function ring(x,y,z,r){return Array.from({length:60},(_,i)=>[x+r*Math.cos(i*Math.PI/30),y+r*Math.sin(i*Math.PI/30),z])}
  function tank(x,y,r,h,t){
    const top=ring(x,y,h,r),bottom=ring(x,y,1,r);
    for(let i=0;i<30;i++){
      const a=(i+52)%60,b=(a+1)%60;
      polygon([bottom[a],bottom[b],top[b],top[a]],'hsl(181 30% '+(45+18*Math.cos(i/29*Math.PI))+'%)');
    }
    polygon(top,'#c9d4ec');polygon(ring(x,y,h+.1,r-2),'#265fa1');
    polygon(ring(x,y,h+.2,r-4),'#4482ce');
    for(let i=0;i<3;i++){const rr=r*(.3+i*.17);line(ring(x,y,h+.4,rr),'#81ace5',.55)}
    const a=t*.18;
    line([[x-r*Math.cos(a),y-r*Math.sin(a),h+2],[x+r*Math.cos(a),y+r*Math.sin(a),h+2]],light,1.6);
  }
  function pipe(path,t){
    line(path,'#173d65',5);line(path,'#a7c2e8',2.9);
  }
  function building(x,y,w,d,h){
    box(x,y,0,w,d,h,'#e3d2a8','#c6ab89','#947d71');
    const bays=4,step=w/bays;
    for(let i=0;i<bays;i++){
      const a=x+i*step;
      polygon([[a,y,h+7],[a+step,y,h],[a+step,y+d,h],[a,y+d,h+7]],i%2?'#e3bc8a':'#f4d4a2');
      polygon([[a,y+d,h],[a+step,y+d,h],[a,y+d,h+7]],'#ad8d74');
      for(let j=2;j<d;j+=4)line([[a,y+j,h+7],[a+step,y+j,h]],'#c49977',.48);
    }
    for(let i=3;i<w-4;i+=9){box(x+i,y+d,.45*h,6,.7,6,'#a7bfe1','#2a5480','#366190');}
    for(let i=3;i<d-3;i+=7)polygon([[x+w,y+i,3],[x+w,y+i+4,3],[x+w,y+i+4,h-4],[x+w,y+i,h-4]],navy);
  }
  function container(x,y,z,c){
    const colors=c?['#f4b789','#d68a6c','#a86254']:['#6c9dd3','#417ab7','#26598e'];
    box(x,y,z,19,8,8,...colors);
    for(let j=2;j<19;j+=2.6)line([[x+j,y+8,z+1],[x+j,y+8,z+7]],colors[2],.6);
  }
  function ship(t){
    const b=Math.sin(t)*.65,pts=[[-83,57],[-13,57],[2,66],[-12,77],[-83,77],[-87,70]];
    polygon(pts.map(([x,y])=>[x,y,-5+b]),'#112d47');
    for(let i=0;i<pts.length;i++){
      let a=pts[i],d=pts[(i+1)%pts.length];polygon([[...a,-5+b],[...d,-5+b],[...d,3+b],[...a,3+b]],i===2||i===3?'#c8664d':'#814f4e');
    }
    polygon(pts.map(([x,y])=>[x,y,4+b]),'#d3c3a4');
    for(let i=0;i<3;i++)for(let j=0;j<2;j++)container(-71+i*20,59+j*8,4+b,(i+j)%2);
    box(-83,59,4+b,10,14,14,'#fbdfae','#d0bd9f','#a09988');box(-84,58,15+b,12,16,3,'#9fbadf','#32597f','#305981');
  }
  function dropPath(){
    const p=new Path2D();p.moveTo(0,-143);p.bezierCurveTo(-17,-96,-97,-29,-97,31);p.bezierCurveTo(-97,153,94,159,97,34);p.bezierCurveTo(98,-25,37,-84,0,-143);p.closePath();return p;
  }
  const drop=dropPath();
  function wave(y,t,amp=4){
    const p=new Path2D();p.moveTo(-140,y);
    for(let x=-140;x<=140;x+=2)p.lineTo(x,y+amp*Math.sin(x*.044+t)+2*Math.sin(x*.076-t*.55));
    return p;
  }
  function stroke(p,color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(p)}
  function ellipse(x,y,rx,ry,color,width){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()}
  const clamp=(v)=>Math.max(0,Math.min(1,v));
  const mix=(a,b,f)=>a+(b-a)*f;
  function phase(v,start,end){const u=clamp((v-start)/(end-start));return u*u*(3-2*u)}
  // Both the engraved cover and the calibrated vessel use one ordered silhouette.
  function vesselOutline(f){
    const curves=[[[0,-143],[-17,-96],[-97,-29],[-97,31]],[[-97,31],[-97,153],[94,159],[97,34]],[[97,34],[98,-25],[37,-84],[0,-143]]];
    const edges=[[[0,-100],[-83,-100],[-83,8]],[[-83,8],[-83,100],[83,100],[83,8]],[[83,8],[83,-100],[0,-100]]];
    const path=new Path2D();
    curves.forEach((curve,i)=>{const edge=edges[i];for(let j=0;j<=48;j++){const u=j/48,v=1-u;
      const n=u*(edge.length-1),k=Math.min(Math.floor(n),edge.length-2);
      const pt=[0,1].map(axis=>mix(v*v*v*curve[0][axis]+3*v*v*u*curve[1][axis]+3*v*u*u*curve[2][axis]+u*u*u*curve[3][axis],mix(edge[k][axis],edge[k+1][axis],n-k),f));
      if(!i&&!j)path.moveTo(...pt);else path.lineTo(...pt)
    }});path.closePath();return path;
  }
  function traced(points,progress,color,width,pen=false){
    if(progress<=0)return;
    const lengths=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1]));
    let remaining=clamp(progress)*lengths.reduce((a,b)=>a+b,0),tip=points[0];
    ctx.beginPath();ctx.moveTo(...tip);
    for(let i=0;i<lengths.length;i++){const a=points[i],b=points[i+1],f=clamp(remaining/(lengths[i]||1));tip=[mix(a[0],b[0],f),mix(a[1],b[1],f)];ctx.lineTo(...tip);remaining-=lengths[i];if(remaining<=0)break}
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();
    if(pen&&progress<.999){ctx.save();ctx.translate(...tip);ctx.rotate(.58);shape([[0,0],[-3,-7],[-3,-35],[3,-35],[3,-7]],'#d8893b');shape([[0,0],[-3,-7],[3,-7]],'#244466');ctx.restore()}
  }
  function survey(t,u){
    const shift=phase(u,0,.44),scale=mix(1,.47,shift);
    ctx.save();ctx.translate(-101*shift,10*shift);ctx.scale(scale,scale);hero(t,1,1-shift);ctx.restore();
    const feed=[[-62,42],[-37,42],[-37,22],[0,22]];
    traced(feed,phase(u,.25,.50),'#416d98',5,true);
    const wheel=phase(u,.35,.55);
    if(wheel>0){ctx.save();ctx.translate(-37,37);ctx.scale(wheel,wheel);ctx.rotate(t*.36);ellipse(0,0,7,7,'#174e80',2);
      for(let k=0;k<4;k++){ctx.rotate(Math.PI/2);stroke(new Path2D('M0 0 Q4 -5 6 -1'),'#467fb0',1.3)}ctx.restore()}
    const shell=[[0,6],[55,6],[60,12],[60,33],[55,38],[0,38],[-5,32],[-5,12],[0,6]];
    traced(shell,phase(u,.39,.67),'#234c75',2,true);
    for(let j=0;j<9;j++){const a=phase(u,.55+j*.019,.75+j*.019);if(!a)continue;
      ctx.save();ctx.globalAlpha=a;ctx.translate(0,(1-a)*-36);traced([[3+j*5,10],[6+j*5,15],[3+j*5,27],[5+j*5,34]],1,'#1c7ede',2.1);ctx.restore()}
    const roof=[[83,21],[83,-14],[96,-24],[96,-14],[109,-24],[109,-14],[123,-24],[123,21],[83,21]];
    traced(roof,phase(u,.55,.82),'#205587',1.5,true);
    traced([[60,22],[74,22],[74,-1],[83,-1]],phase(u,.72,.89),'#1569bc',3,true);
    traced([[113,21],[113,62],[-102,62],[-102,57]],phase(u,.80,1),'#3385d7',2,true);
    if(u>.83){ctx.save();ctx.globalAlpha=phase(u,.83,1);label('Treatment',26,-4,11);label('Mill',103,-34,11);label('Return to production',29,83,11);ctx.restore()}
  }
  function hero(t,m=0,annotations=1){
    const outline=vesselOutline(phase(m,0,.75));
    const ocean=1-phase(m,.05,.72);
    const chart=phase(m,.22,.85);
    const marks=phase(m,.60,1)*annotations;
    const bottom=100, height=200, low=70, high=80;
    const level=value=>bottom-height*value/100;

    ctx.save();
    ctx.clip(outline);
    ctx.fillStyle='#dce8f4';ctx.fillRect(-110,-145,220,290);
    ctx.fillStyle='#426fae';ctx.fillRect(-110,mix(12,level(low),chart),220,160);
    ctx.save();ctx.globalAlpha=chart;
    ctx.fillStyle='#8eb5de';ctx.fillRect(-83,level(high),166,level(low)-level(high));
    ctx.restore();

    ctx.save();ctx.globalAlpha=ocean;
    const grad=ctx.createLinearGradient(-100,-110,100,125);
    grad.addColorStop(0,'#e0f5ff');grad.addColorStop(.35,'#aec3e7');grad.addColorStop(1,'#2665ab');
    ctx.fillStyle=grad;ctx.fillRect(-110,-145,220,290);
    const tide=wave(12,t*.45,5);tide.lineTo(140,160);tide.lineTo(-140,160);tide.closePath();
    ctx.fillStyle='#195497';ctx.fill(tide);
    for(let i=0;i<41;i++)stroke(wave(14+i*3,t*.45+i*.1,5),'#8eb5ea',i%5===0?1.1:.48);
    // Loaded cargo vessel crossing the waterline.
    ctx.save();ctx.translate(-2+Math.sin(t*.23)*7+phase(m,.03,.54)*180,2+Math.sin(t*.6));
    const hull=new Path2D('M-70 -2 L-54 -2 L-51 0 L44 0 L67 -5 L57 6 L45 11 L-54 11 L-65 5 Z');ctx.fillStyle='#0f3154';ctx.fill(hull);
    ctx.fillStyle='#db8757';ctx.fillRect(-49,7,92,2);
    ctx.fillStyle='#edf0cf';ctx.fillRect(-59,-13,12,11);ctx.fillRect(-57,-17,10,4);
    ctx.fillStyle='#173b61';ctx.fillRect(-56,-15,7,1.7);
    for(let row=0;row<2;row++)for(let j=0;j<(row?4:6);j++){const x=-43+j*15+(row?15:0),y=-8-row*7;ctx.fillStyle=['#ce734a','#f5bd7d','#4371a6'][(j+row)%3];ctx.fillRect(x,y,14,6);ctx.fillStyle='#0f355a2f';for(let k=2;k<14;k+=3)ctx.fillRect(x+k,y+1,.7,4)}
    ctx.restore();
    ctx.restore();
    ctx.restore();

    ctx.save();ctx.globalAlpha=marks;
    for(const value of [0,low,high,100]){
      const y=level(value);
      traced([[83,y],[93,y]],1,'#315c85',.8);
      label(value+'%',100,y+4,11,'#21466c','left');
    }
    label('Share of treated wastewater recoverable for reuse',0,127,10,'#21466c');
    ctx.restore();
    stroke(outline,chart>.5?'#316596':'#b3d7f9',1.15);
  }
  function millInterior(t,u){
    // The vat is already on the factory floor. Open the roof and move the camera to it.
    const open=phase(u,0,.48),zoom=phase(u,.23,1);
    ctx.save();ctx.scale(1+2.3*zoom,1+2.3*zoom);ctx.translate(-14*zoom,-16*zoom);
    ctx.fillStyle='#afc5d7';ctx.fillRect(-86,28+zoom*110,175,5);
    const roof=new Path2D('M-87 19 V-24 L-56 -46 V-30 L-22 -48 V-30 L12 -48 V-30 L47 -48 V-29 H87 V21');
    ctx.save();ctx.translate(0,-open*200);stroke(roof,'#365b7b',3);
    for(let x=-77;x<65;x+=34){ctx.fillStyle='#99b8cf';ctx.fillRect(x,-22,19,9)}ctx.restore();
    ctx.translate(14,16);ctx.scale(.303,.303);vat(t);ctx.restore();
  }
  function mill(t){millInterior(t,0)}
  function quay(t){
    ctx.save();ctx.scale(1.65,1.65);ctx.translate(104,-10);
    ship(t);ctx.restore();
    ctx.save();ctx.translate(-75,-48);
    for(const x of [0,32]){box(x,-3,0,3,4,49,light,'#cb8958','#8c695c')}
    box(-3,-4,48,65,5,4,light,'#ce8955','#b57352');
    line([[0,-3,51],[21,-3,72],[60,-3,51]],'#916e56',2);let lift=27+Math.sin(t*.5)*3;
    line([[52,-2,50],[52,-2,lift]],'#385778',1);container(47,-2,lift-8,1);ctx.restore();
    for(let i=0;i<6;i++)stroke(wave(54+5*i,t*.5+i*.3,2.2),i%2?'#2a66aa':'#6e97c9',1);
  }
  function works(t){
    ctx.save();ctx.scale(2.65,2.65);ctx.translate(-17,8);
    tank(4,0,23,14,t);tank(23,-24,15,18,t);
    pipe([[23,-39,14],[23,-46,14],[-12,-46,14],[-12,-18,14]],t);
    pipe([[4,21,9],[4,31,9],[40,31,9],[40,45,9]],t);ctx.restore();
    for(let i=0;i<5;i++)stroke(wave(89+i*3,t*.45,1.8),'#2861a2',.75);
  }
  function shape(points,color){ctx.beginPath();points.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill()}
  function label(text,x,y,size=12,color='#0e345d',align='center'){ctx.fillStyle=color;ctx.font='500 '+size+'px Helvetica, Arial, sans-serif';ctx.textAlign=align;ctx.fillText(text,x,y)}
  function droplet(x,y,s,color){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle=color;ctx.fill(drop);ctx.restore()}
  function vat(t){
    ctx.save();ctx.translate(-4,12);
    shape([[-120,-25],[-108,47],[109,47],[120,-25]],'#356090');
    ctx.fillStyle='#1f4a7a';ctx.fillRect(-108,30,217,13);
    ctx.beginPath();ctx.ellipse(0,-25,120,15,0,0,Math.PI*2);ctx.fillStyle='#b0c3e2';ctx.fill();
    ctx.beginPath();ctx.ellipse(0,-25,112,10,0,0,Math.PI*2);ctx.fillStyle='#566a91';ctx.fill();
    // Feed roll sits on a bracket bolted to the side of the bath.
    stroke(new Path2D('M-104 22 V-98 H-76'),'#405f79',4);
    ctx.fillStyle='#547da4';ctx.fillRect(-88,-106,24,10);
    ellipse(-88,-101,4,5,'#b9ccdc',1.4);ellipse(-64,-101,4,5,'#b9ccdc',1.4);
    for(let j=0;j<24;j++){const p=new Path2D();p.moveTo(-88+j,-101);p.bezierCurveTo(-128+j,-70,-63+j,-63,-41+j,-25);stroke(p,(j+Math.floor(t*3))%4?'#518abf':'#b2c5de',1.5)}
    for(let j=0;j<4;j++)ellipse(29,-25,15+j*10+Math.sin(t)*3,2+j,'#9dabbf',.7);
    stroke(new Path2D('M96 39 H125 V63 H151'),'#6388ab',5);
    ctx.restore();
  }
  function membrane(t){
    const x=-103,y=-38;ctx.fillStyle='#b6c7e3';ctx.fillRect(x,y,206,76);ctx.fillStyle='#6793be';ctx.fillRect(x+3,y+4,90,68);ctx.fillStyle='#7fa7da';ctx.fillRect(0,y+4,100,68);
    for(let i=0;i<10;i++){const xx=-12+i*2;stroke(new Path2D('M'+xx+' -43 q6 12 0 24 t0 24 t0 25'),'#245081',1)}
    for(let i=0;i<51;i++){const a=(i*.093+t*.18)%1;const xx=-98+a*(i%3?82:193);ctx.fillStyle=i%3?'#79597a':'#f8e4a5';ctx.beginPath();ctx.arc(xx,-29+(i*19%58),i%3?2.2:1.5,0,7);ctx.fill()}
    stroke(new Path2D('M-135 0 h30 M104 0 h30'),'#4677ac',8);label('Feed water',-70,64);label('Filtered water',67,64);
  }
  function pump(t,spread=0){
    ctx.save();ctx.translate(-12,5);
    ctx.fillStyle='#295a92';ctx.fillRect(-97,-17,68,34);ctx.fillRect(8,-70,24,57);ctx.fillStyle='#7698c6';ctx.fillRect(-101,-23,7,45);ctx.fillRect(2,-74,36,8);
    ctx.fillStyle='#406691';ctx.fillRect(-34,38,82,10);
    const offset=spread;
    for(let j=0;j<4;j++){const x=4+j*offset,y=-j*offset*.3;ctx.fillStyle=['#275384','#4579b7','#9bb2d6','#dbad73'][j];ctx.beginPath();ctx.ellipse(x,y,40-j*5,40-j*5,0,0,7);ctx.fill();ellipse(x,y,39-j*5,39-j*5,'#1b4068',.85);
      if(j===3){ctx.save();ctx.translate(x,y);ctx.rotate(t*.5);for(let k=0;k<6;k++){ctx.rotate(Math.PI/3);stroke(new Path2D('M0 0 Q14 -12 19 0'),'#346293',3)}ctx.restore()}}
    ctx.restore();label(spread?'Impeller and housing':'Pump assembly',0,90);
  }
  function manifest(t){
    ctx.save();ctx.rotate(-.07);ctx.fillStyle='#c4bda5';ctx.fillRect(-83,-88,166,181);ctx.fillStyle='#fff5da';ctx.fillRect(-88,-93,166,181);
    label('CUSTOMS DECLARATION',-69,-66,10,'#2c5077','left');
    for(let j=0;j<5;j++)stroke(new Path2D('M-67 '+(-46+j*19)+' H59'),'#9ea8c6',.85);
    label('Machinery for filtering',-66,-24,10,'#23486f','left');label('or purifying water',-66,-8,10,'#23486f','left');
    ctx.rotate(.12);const sy=22+Math.max(0,1-age*3)*-65;ctx.strokeStyle='#a3583d';ctx.lineWidth=2;ctx.strokeRect(-56,sy,118,37);label('HS 842121',3,sy+25,18,'#9c513d');ctx.restore();
  }
  const tariffRates=[6.4,3.6,2.5,2.7];
  const tariffQuarters=['Lowest access','Second quarter','Third quarter','Highest access'];
  function groups(t,progress=0){
    const colors=['#d4875c','#87a3c7','#6089bb','#316197'];
    const spread=phase(progress,0,.78);
    ctx.save();ctx.globalAlpha*=1-phase(progress,.68,1);
    for(let g=0;g<4;g++){
      const count=g===0?28:27;
      for(let i=0;i<count;i++){
        const x=mix(-120+g*65+i%5*8,-130+220*tariffRates[g]/8*(i+.5)/count,spread);
        const y=mix(-41+Math.floor(i/5)*9,-36+g*37,spread);
        ctx.fillStyle=colors[g];ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill();
      }
    }
    ctx.globalAlpha*=1-phase(progress,0,.25);
    label('Lowest access',-98,40,10);label('Highest access',98,40,10);
    stroke(new Path2D('M-84 53 H78 l-6 -4 M78 53 l-6 4'),'#3f6a9b',1);
    ctx.restore();
  }
  function bars(values,names,t,heading,progress=1){
    label(heading,-131,-79,12,'#1f4064','left');
    const step=values.length===4?37:57;
    for(let i=0;i<values.length;i++){
      const y=-40+i*step,len=220*values[i]/8;
      label(names[i],-130,y-5,10,'#1f4167','left');
      ctx.fillStyle='#c3cee1';ctx.fillRect(-130,y,220,6);
      ctx.fillStyle=i===0?'#c77b50':'#3668a3';ctx.fillRect(-130,y,len*progress,9);
      label(values[i].toFixed(1)+'%',-124+len,y+9,13,'#163a62','left');
    }
  }
  function tariffChart(t){bars(tariffRates,tariffQuarters,t,'Median applied MFN tariff')}
  function rankToChart(t,u){
    ctx.save();ctx.globalAlpha*=phase(u,.48,1);
    bars(tariffRates,tariffQuarters,t,'Median applied MFN tariff',phase(u,.32,.92));
    ctx.restore();
    groups(t,u);
  }
  function recovery(t){
    for(let j=0;j<10;j++){const x=-105+(j%5)*50,y=-39+Math.floor(j/5)*55;const c=j<7?'#245fa2':j===7?'#678ebe':'#b8c6dc';droplet(x,y,.15,c)}
    label('Share of treated effluent recoverable',0,70,12);
  }
  function price(t){
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=-70+i*25-j*13,y=-2+i*7+j*5;ctx.fillStyle='#bd8651';ctx.fillRect(x-11,y,22,4);ctx.beginPath();ctx.ellipse(x,y,11,4,0,0,7);ctx.fillStyle='#f4c982';ctx.fill()}
    ctx.save();ctx.translate(58,8);const n=35;box(-n/2,-n/2,0,n,n,n,'#99b8e3','#6692cb','#386ba6');ctx.restore();label('US$0.30',-52,70);label('1 m³',58,70);
  }
  function policy(t){
    ctx.save();ctx.translate(-78,-9);ctx.scale(.36,.36);pump(t);ctx.restore();
    ctx.save();ctx.translate(0,-9);ctx.scale(.36,.36);manifest(t);ctx.restore();
    ctx.save();ctx.translate(85,-9);ctx.scale(.44,.44);works(t);ctx.restore();
    label('Technology',-84,53,11);label('Trade policy',0,53,11);label('Finance',84,53,11);
    stroke(new Path2D('M-85 65 Q0 91 85 65'),'#5c80af',1);
  }

  function flakes(t){
    for(let j=0;j<72;j++){const x=-110+(j*37%105),y=-55+(j*21%90)+Math.sin(t+j)*1.3;
      shape([[x,y],[x+4,y-3],[x+7,y+2],[x+2,y+4]],['#517eb3','#ce9767','#5d86ad'][j%3])}
    ctx.save();ctx.translate(67,8);ctx.scale(.53,.53);membrane(t);ctx.restore();
    label('Plastic wash water',-67,64);label('On-site treatment',65,64);
  }
  function prototype(t){
    for(let j=0;j<10;j++){ctx.save();ctx.translate(-108+(j%5)*49,-30+Math.floor(j/5)*51);ctx.rotate(.05*Math.sin(t+j));droplet(0,0,.145,j<9?'#2660a1':'#9cb2cd');ctx.restore()}
    label('Water reused in prototype testing',0,75);
  }
  function ledger(t){
    ctx.fillStyle='#afbcce';ctx.fillRect(-91,-73,176,158);ctx.fillStyle='#fff6de';ctx.fillRect(-95,-78,176,158);
    label('Operating record',-77,-51,15,'#1a3b5f','left');const labels=['Water recovered','Operating cost','Freshwater saved'];
    labels.forEach((l,i)=>{const y=-23+i*31;stroke(new Path2D('M-77 '+(y+7)+' H62'),'#c1c5ad',1);label(l,-77,y,10,'#2e4c6c','left');
      ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,age*2.3-i*.4));stroke(new Path2D('M40 '+(y-2)+' l4 4 9 -12'),'#305b92',2);ctx.restore()});
  }
  const icons=[hero,mill,quay,t=>bars([6.4,2.7],['Lowest access','Highest access'],t,'Median applied MFN tariff'),works,hero,null,vat,membrane,t=>pump(t,21),manifest,groups,tariffChart,t=>bars([6.7,2.7],['Lowest access','Highest access'],t,'Median MFN tariff on selected spare parts'),recovery,price,policy,t=>pump(t),flakes,prototype,ledger,t=>hero(t,1),t=>survey(t,1)];

  const locations=[[.19,.42],[.40,.61],[.62,.36],[.83,.54]];
  const mobileLocations=[[.26,.22],[.73,.37],[.25,.62],[.71,.76]];
  const buttons=()=>Array.from(document.querySelectorAll('#map button'));
  function map(w,h,t,mobile){
    const el=document.querySelector('#stage');el.style.setProperty('--map-top',canvas.offsetTop+'px');el.style.setProperty('--map-height',h+'px');
    const stops=(mobile?mobileLocations:locations).map(([x,y])=>[x*w,y*h]);
    const reveal=scene===6?phase(age,.04,.90):1;
    const path=[];let prev=[-30,stops[0][1]+h*.1];
    for(const [x,y] of [...stops,[w+40,stops[3][1]+h*.1]]){const mid=(prev[0]+x)/2;
      for(let j=0;j<=50;j++){const u=j/50,v=1-u;path.push([v*v*v*prev[0]+3*v*u*mid+u*u*u*x,(v*v*v+3*v*v*u)*prev[1]+(3*v*u*u+u*u*u)*y])}prev=[x,y]}
    traced(path,reveal,'#285483',mobile?22:32);traced(path,reveal,'#1f74c4',mobile?17:25);
    for(const offset of [-1,1]){
      const stream=path.map(([x,y],j)=>[x,y+offset*(3+Math.sin(j*.17-t*1.3)*1.9)]);
      traced(stream,reveal,offset>0?'#609ed0':'#86bce3',.85);
    }
    const nav=buttons();stops.forEach(([x,y],i)=>{
      const appear=scene===6?phase(age,.14+i*.16,.32+i*.16):1;
      let sc=mobile?.25:Math.min(.46,w/2400);ctx.save();ctx.translate(x,y-15);ctx.scale(sc*appear,sc*appear);
      if(i===2){for(let j=0;j<2;j++)box(-12+j*24,0,0,17,12,j?23:50,'#f0c184','#df965b','#995c4a')}
      else [mill,quay,null,works][i](t);ctx.restore();
      if(nav[i]){nav[i].style.opacity=appear;nav[i].style.left=x+'px';nav[i].style.top=y+8+'px'}
    });
  }
  let stop=0,direction=1,scene=0,previous=0,age=1,time=0,last=0,frame=0;
  let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function picture(i,w,h,t,alpha,travel,mobile){
    if(alpha<=0)return;ctx.save();ctx.globalAlpha=alpha;
    if(i===6){map(w,h,t,mobile);ctx.restore();return}
    const homeX=(mobile?.5:.73)*w,homeY=(mobile?.47:.455)*h;
    const point=(mobile?mobileLocations:locations)[stop];
    const zooming=previous===6||scene===6;
    const z=zooming?(i===previous?age:1-age):0;
    ctx.translate(homeX+(zooming?(point[0]*w-homeX)*z:travel),homeY+(point[1]*h-homeY)*z);ctx.scale(1-.76*z,1-.76*z);
    const scale=mobile?Math.min(w/350,h/325):Math.min(w/665,h/480);
    ctx.scale(scale,scale);icons[i](t);ctx.restore();
  }
  function placed(draw,x,y,s,opacity=1){
    if(opacity<=0||s<=0)return;ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.globalAlpha*=opacity;draw();ctx.restore();
  }
  function fabricPass(t,u){millInterior(t,u)}
  function treatmentPass(t,u){
    const a=phase(u,0,.55),b=phase(u,.28,1);
    placed(()=>vat(t),-108*a,-13*a,1-.61*a,1-phase(u,.53,.88));
    placed(()=>membrane(t),61*(1-b),12*(1-b),.36+.64*b,phase(u,.28,.75));
    ctx.save();ctx.globalAlpha=Math.sin(u*Math.PI);
    traced([[-68,3],[-68,38],[-38,38],[-38,12],[0,12]],phase(u,.08,.72),'#439fd5',5);ctx.restore();
  }
  function unload(t,u){
    const lift=phase(u,.06,.54),open=phase(u,.50,.92),land=phase(u,.38,1);
    placed(()=>quay(t),-145*land,24*land,1-.48*land,1-phase(u,.35,.8));
    const x=mix(-25,0,lift),y=mix(-58,0,land)-22*lift*(1-land);
    ctx.save();ctx.translate(x,y);ctx.scale(.22+.78*land,.22+.78*land);
    placed(()=>pump(t),0,0,1,phase(u,.43,.69));
    ctx.globalAlpha=phase(u,0,.14)*(1-phase(u,.7,1));
    for(const side of [-1,1]){const l=side<0?-84:0;ctx.fillStyle=side<0?'#bf7047':'#dd9568';
      ctx.fillRect(l+side*open*77,-44,84,88);for(let k=6;k<82;k+=9){ctx.fillStyle='#8e5b48';ctx.fillRect(l+side*open*77+k,-40,1,79)}}
    ctx.restore();
  }
  function catalog(t,u){
    const land=phase(u,.18,.88);
    placed(()=>pump(t,21),-80*land,0,1-.63*land,1-phase(u,.22,.65));
    placed(()=>manifest(t),66*(1-land),5, .75+.25*land,land);

  }
  function compareParts(t,u){
    const values=[mix(6.4,6.7,u),3.6,2.5,2.7],names=['Lowest access','Second quarter','Third quarter','Highest access'];
    for(let i=0;i<4;i++){ctx.save();ctx.globalAlpha*=i===1||i===2?1-u:1;
      const y=-40+i*37-(i===3?54*u:0),v=values[i];label(names[i],-130,y-5,10,'#244a6d','left');
      ctx.fillStyle='#d6e4f0';ctx.fillRect(-130,y,220,6);ctx.fillStyle=i?'#457bad':'#c77b50';ctx.fillRect(-130,y,220*v/8,9);
      // Show only the two measured endpoints as the visual scale changes.
      if(i||u<.12||u>.88)label((i?v:u>.88?6.7:6.4).toFixed(1)+'%',-124+220*v/8,y+9,13,'#214766','left');ctx.restore()}
    label(u<.5?'Median applied MFN tariff':'Median MFN tariff on selected spare parts',-131,-79,12,'#244c71','left');
  }
  // Keep each physical object in model coordinates during its transfer. Reverse playback
  // runs the same path in the opposite direction, including loading and disassembly.
  function pilotCost(t,u){
    const picked=phase(u,.05,.56),cube=phase(u,.42,.94);
    placed(()=>recovery(t),-42*picked,0,1-.2*picked,1-phase(u,.05,.58));
    placed(()=>price(t),24*(1-cube),8*(1-cube),.83+.17*cube,cube);
  }
  function recordResult(t,u){
    const shrink=phase(u,0,.62),write=phase(u,.36,1);
    placed(()=>prototype(t),-45*shrink,-40*shrink,1-.65*shrink,1-phase(u,.22,.77));
    placed(()=>ledger(t),80*(1-write),0,.9+.1*write,write);
    ctx.save();ctx.globalAlpha=Math.sin(Math.PI*u);label('90%',mix(0,48,shrink),mix(65,-23,shrink),mix(22,12,shrink),'#285f90');ctx.restore();
  }

  const transfers=[[1,7,fabricPass],[7,8,treatmentPass],[2,17,unload],[9,10,catalog],[12,13,compareParts],[14,15,pilotCost],[19,20,recordResult]];

  function render(now){
    const dt=last?Math.min(.08,(now-last)/1000):0;last=now;
    if(!paused){time+=dt;age=Math.min(1,age+dt/((scene===6||[21,22].includes(scene)||[21,22].includes(previous))?2.45:1.6))}else age=1;
    const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,2);
    if(w&&h){if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
    ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
    const mobile=matchMedia('(max-width:700px)').matches;
    const ease=age*age*(3-2*age);
    const transfer=transfers.find(([a,b])=>(previous===a&&scene===b)||(previous===b&&scene===a));
    const pumpPair=(previous===17&&scene===9)||(previous===9&&scene===17);
    const rankPair=(previous===11&&scene===12)||(previous===12&&scene===11);
    const vesselPair=(previous===0&&scene===21)||(previous===21&&scene===0);
    const surveyPair=(previous===21&&scene===22)||(previous===22&&scene===21);
    if(age<1&&(transfer||pumpPair||rankPair||vesselPair||surveyPair)){
      ctx.save();ctx.translate((mobile?.5:.73)*w,(mobile?.47:.455)*h);
      const scale=mobile?Math.min(w/350,h/325):Math.min(w/665,h/480);ctx.scale(scale,scale);
      if(transfer){transfer[2](time,scene===transfer[1]?age:1-age)}
      else if(vesselPair){hero(time,scene===21?ease:1-ease)}
      else if(surveyPair){survey(time,scene===22?ease:1-ease)}
      else if(pumpPair){pump(time,21*(scene===9?ease:1-ease))}
      else if(rankPair){rankToChart(time,scene===12?ease:1-ease)}
      ctx.restore();
    }else{
      if(age<1)picture(previous,w,h,time,1,-direction*ease*w,mobile);
      picture(scene,w,h,time,1,direction*(1-ease)*w,mobile);
    }

    }
    if(!paused&&!document.hidden)frame=requestAnimationFrame(render);
  }
  function refresh(){cancelAnimationFrame(frame);frame=requestAnimationFrame(render)}
  new ResizeObserver(refresh).observe(canvas);document.addEventListener('visibilitychange',()=>{last=0;refresh()});
  return {go(i,chapter=0,dir=1){stop=chapter;direction=dir;previous=scene;scene=i;age=i===previous?1:0;refresh()},pause(v){paused=v;refresh()},get paused(){return paused}};
})();
