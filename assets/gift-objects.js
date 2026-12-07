/* Independent runtime for the letter's projected 3D wire illustrations. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.LoveGiftObjects = api;
})(typeof window === 'undefined' ? null : window, function () {
  'use strict';
  const TAU = Math.PI * 2;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const labels = {
    heart: 'Гранёное сердце', stars: 'Созвездие', rain: 'Капля дождя',
    moon: 'Месяц', orbit: 'Орбита', rose: 'Роза', butterfly: 'Бабочка',
    diamond: 'Бриллиант', planet: 'Планета с кольцами', infinity: 'Бесконечность',
    snowflake: 'Снежинка', crane: 'Журавлик оригами'
  };
  function sculpture() {
    const points = [], lines = [], faces = [];
    return {
      points, lines, faces,
      point(x,y,z=0) { return points.push([x,y,z])-1; },
      line(a,b,weight=1) { lines.push([a,b,weight]); },
      face(a,b,c) { faces.push([a,b,c]); },
      path(coords, closed, weight) {
        const ids = coords.map(v => this.point(...v));
        for (let i=1;i<ids.length;i++) this.line(ids[i-1],ids[i],weight);
        if (closed && ids.length>2) this.line(ids.at(-1),ids[0],weight);
        return ids;
      }
    };
  }
  function ring(s, radius, a, b, skew=1, weight=.3, count=38) {
    return s.path(Array.from({length:count},(_,i)=>{
      const t=i*TAU/count;
      return [radius*(Math.cos(t)*a[0]+Math.sin(t)*b[0]*skew),
        radius*(Math.cos(t)*a[1]+Math.sin(t)*b[1]*skew),
        radius*(Math.cos(t)*a[2]+Math.sin(t)*b[2]*skew)];
    }),true,weight);
  }
  function slab(s, contour, depth, center) {
    const front=s.path(contour.map(([x,y])=>[x,y,depth]),true,1);
    const back=s.path(contour.map(([x,y])=>[x*.94,y*.94,-depth]),true,.53);
    const f=s.point(...center,depth*1.48), b=s.point(...center,-depth*1.38);
    for (let i=0;i<front.length;i++) {
      const j=(i+1)%front.length;
      s.line(front[i],back[i],.51);
      if (i%2===0) s.line(front[i],back[j],.25);
      s.line(f,front[i],.78);
      s.line(b,back[i],.26);
      s.face(f,front[i],front[j]); s.face(b,back[j],back[i]);
    }
  }
  function heart(s){
    const outline=[ [0,-.47],[-.22,-.74],[-.47,-.73],[-.72,-.62],[-.9,-.36],[-.88,.05],[-.67,.38],[-.35,.65],[0,.92],[.39,.61],[.7,.35],[.92,-.02],[.82,-.45],[.55,-.69],[.29,-.73] ];
    slab(s,outline,.24,[0,.14]);
    ring(s,1.38,[.96,-.24,0],[.2,.76,.58],.64,.30,40);
    ring(s,1.21,[.9,.09,.4],[-.32,.76,.55],.72,.21,34);
    ring(s,1.03,[.96,0,.24],[0,1,0],1.10,.16,34);
  }
  function stars(s){
    const pts=[[-.99,.40,-.24],[-.58,-.33,.25],[-.24,-.12,-.46],[.04,-.72,.1],[.47,-.15,.42],[.95,-.53,-.25],[.75,.42,.14],[.29,.68,-.33]];
    const ids=s.path(pts,false,.63);
    for (const [i,j] of [[0,7],[1,3],[2,7],[3,5],[4,6]]) s.line(ids[i],ids[j],.3);
    for (const [x,y,z] of pts) {
      s.path([[x-.055,y,z],[x+.055,y,z]],false,.91);
      s.path([[x,y-.055,z],[x,y+.055,z]],false,.91);
    }
    const outline=Array.from({length:10},(_,i)=>{
      const t=i*TAU/10-Math.PI/2,r=i%2 ? .19 : .43;
      return [r*Math.cos(t),.07+r*Math.sin(t)];
    });
    slab(s,outline,.12,[0,.07]);
    ring(s,1.28,[.97,.03,.22],[.05,.84,-.53],.78,.19,42);
  }
  function rain(s){
    const drop=[[0,-1],[-.12,-.71],[-.33,-.43],[-.55,-.08],[-.59,.25],[-.42,.56],[-.20,.72],[.12,.73],[.40,.61],[.59,.31],[.56,-.06],[.33,-.44],[.12,-.74]];
    slab(s,drop,.23,[0,.21]);
    for(let i=0;i<13;i++){
      const side=i%2?1:-1,x=side*(.74+(i%4)*.13),y=-.80+(i%7)*.26,z=Math.sin(i*1.2)*.66;
      s.path([[x+.05,y-.12,z],[x-.06,y+.16,z-.04]],false,.37+(i%3)*.10);
    }
    ring(s,.91,[1,0,0],[0,.38,.92],.55,.51,38);
    ring(s,1.20,[1,0,.05],[0,.39,.92],.55,.25,40);
  }
  function moon(s){
    const n=16;
    const outer=Array.from({length:n},(_,i)=>{
      const angle=(-.34-1.32*i/(n-1))*Math.PI;
      return [.96*Math.cos(angle),.96*Math.sin(angle)];
    });
    const inner=Array.from({length:n},(_,i)=>{
      const [x,y]=outer[n-1-i];
      return [x+.69*Math.sin(Math.PI*i/(n-1)),y*.99];
    });
    const outline=outer.concat(inner.slice(1,-1));
    // Bridge the two arcs across their thin sections, not across the empty crescent.
    const A=s.path(outline.map(([x,y])=>[x+.06,y,.15]),true,.94);
    const B=s.path(outline.map(([x,y])=>[x+.06,y,-.15]),true,.38);
    for(let i=0;i<A.length;i++){
      if(i%2===0)s.line(A[i],B[i],.42);
      const pair=A.length-i;
      if(i>0&&i<n-1&&A[pair]!=null)s.line(A[i],A[pair],.63);
    }
    for (const [x,y,z] of [[.64,-.55,.1],[.82,.13,-.28],[.45,.48,.34],[-1.05,-.4,-.5],[-1.10,.46,.15]]){
      s.path([[x-.073,y,z],[x+.073,y,z]],false,.72);
      s.path([[x,y-.073,z],[x,y+.073,z]],false,.72);
    }
    ring(s,1.18,[.96,.25,.11],[-.08,.46,.88],1,.22,38);
  }
  function orbit(s){
    for(const tilt of [0,Math.PI/3,Math.PI*2/3]){
      ring(s,.65,[Math.cos(tilt),0,Math.sin(tilt)],[0,1,0],1,.68,26);
    }
    for(const y of [-.35,0,.35]){
      const r=Math.sqrt(.65*.65-y*y);
      s.path(Array.from({length:25},(_,i)=>[r*Math.cos(i*TAU/25),y,r*Math.sin(i*TAU/25)]),true,.71);
    }
    ring(s,1.35,[.92,-.36,.11],[.28,.44,-.85],.87,.47,45);
    ring(s,1.37,[.95,.23,-.18],[-.12,.34,.93],.68,.27,34);
    const massA=s.path([[.83,-.43,.68],[.99,-.47,.63],[1.08,-.33,.68],[.98,-.24,.74],[.85,-.29,.78]],true,.76);
    const massB=s.point(.96,-.36,.85);
    for(const a of massA)s.line(a,massB,.55);
  }
  function rose(s){
    // Nested free-standing, differently curled rims form a real cupped blossom.
    for(let j=0;j<3;j++){
      const count=7-j, radius=[.88,.65,.36][j], center=-.40;
      for(let i=0;i<count;i++){
        const a=(i/count+j*.083)*TAU;
        const orient=(r,t,z)=>[r*Math.cos(t),center+r*Math.sin(t),z];
        const left=a-.54,right=a+.54,inner=radius*.42;
        const ids=s.path([orient(inner,left,.12+j*.1),orient(radius*.75,left,.05+j*.10),
          orient(radius*.99,a-.25,.13+j*.10),orient(radius,a+.055,.23+j*.11),
          orient(radius*.82,right,.38+j*.09),orient(inner,right,.31+j*.12),
          orient(inner*.70,a,.29+j*.09)],true,j===0?.86:.72);
        s.line(ids[0],ids[3],.47);s.line(ids[3],ids[5],.42);
        s.face(ids[0],ids[1],ids[3]);s.face(ids[0],ids[3],ids[6]);
        s.face(ids[3],ids[4],ids[5]);s.face(ids[3],ids[5],ids[6]);
      }
    }
    const stemA=s.path([[.03,-.45,-.18],[.03,-.07,-.23],[-.06,.31,-.20],
      [-.15,.70,-.23],[-.29,1.17,-.25]],false,.94);
    const stemB=s.path([[.09,-.45,-.26],[.10,-.07,-.32],[.01,.31,-.29],
      [-.09,.70,-.33],[-.23,1.17,-.33]],false,.44);
    stemA.forEach((id,i)=>s.line(id,stemB[i],.43));
    for(const [side,y,z] of [[1,.36,.20],[-1,.7,-.09]]){
      const leaf=s.path([[0,y,-.22],[side*.39,y-.36,z],[side*.71,y-.33,z+.15],
        [side*.54,y-.07,z+.24],[side*.25,y+.07,z+.14]],true,.76);
      s.line(leaf[0],leaf[2],.56);s.line(leaf[1],leaf[3],.3);
      s.face(leaf[0],leaf[1],leaf[2]);s.face(leaf[0],leaf[2],leaf[3]);
    }
  }
  function butterfly(s){
    const wing=(side, outline, tip)=>{
      const front=s.path(outline.map(([x,y,z])=>[x*side,y,z]),true,.94);
      const back=s.path(outline.map(([x,y,z])=>[x*side*.98,y*.98,z-.10]),true,.45);
      const joint=s.point(side*tip[0],tip[1],tip[2]);
      const hinge=front[0];
      front.forEach((id,i)=>{
        s.line(id,back[i],.31);
        if(i>0)s.line(joint,id,.60);
        s.face(joint,id,front[(i+1)%front.length]);
      });
      s.line(hinge,joint,.63);
    };
    for(const sign of [-1,1]){
      wing(sign,[[.08,-.16,-.2],[.35,-.57,.05],[.77,-.91,.28],[1.19,-.96,.48],[1.17,-.58,.48],
        [1.02,-.24,.32],[.72,-.04,.12],[.20,.06,-.12]],[.55,-.31,.16]);
      wing(sign,[[.09,-.01,-.21],[.57,.03,.04],[.93,.10,.31],[1.04,.36,.42],[.90,.61,.38],
        [.64,.77,.29],[.37,.75,.16],[.17,.51,-.04]],[.51,.41,.18]);
      s.path([[.055*sign,-.31,-.13],[.19*sign,-.62,-.08],[.38*sign,-.77,-.03]],false,.71);
    }
    const upper=s.point(0,-.38,-.11),lower=s.point(0,.61,-.21);
    const torso=ring(s,.13,[1,0,0],[0,0,1],.75,.74,10);
    torso.forEach(id=>{s.points[id][2]-=.15;s.line(upper,id,.48);s.line(lower,id,.6);});
    s.line(upper,lower,.75);
  }
  function diamond(s){
    const n=10;
    const belt=Array.from({length:n},(_,i)=>{
      const t=i*TAU/n;return s.point(.95*Math.cos(t),-.10,.95*Math.sin(t));
    });
    const table=Array.from({length:n},(_,i)=>{
      const t=(i+.5)*TAU/n;return s.point(.52*Math.cos(t),-.65,.52*Math.sin(t));
    });
    const apex=s.point(0,1.02,0),center=s.point(0,-.65,0);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      s.line(belt[i],belt[j],.92);s.line(table[i],table[j],.85);
      s.line(belt[i],table[i],.71);s.line(table[i],belt[j],.62);
      s.line(apex,belt[i],.77);s.line(center,table[i],.27);
      s.face(apex,belt[i],belt[j]);s.face(table[i],belt[i],belt[j]);s.face(center,table[i],table[j]);
    }
    for(const [x,y,z] of [[-1.13,-.69,.10],[1.17,-.32,.25],[.73,.66,-.03]]){
      s.path([[x-.08,y,z],[x+.08,y,z]],false,.9);
      s.path([[x,y-.10,z],[x,y+.10,z]],false,.9);
    }
  }
  function planet(s){
    // Saturn profile: physically separate, broad flattened rings around a sphere.
    const radius=.67;
    for(let i=0;i<4;i++){
      const t=i*Math.PI/4;
      ring(s,radius,[Math.cos(t),0,Math.sin(t)],[0,1,0],1,.51,23);
    }
    for(const y of [-.46,-.22,0,.22,.46]){
      const r=Math.sqrt(radius*radius-y*y);
      s.path(Array.from({length:20},(_,i)=>[r*Math.cos(i*TAU/20),y,r*Math.sin(i*TAU/20)]),true,.7);
    }
    const major=[Math.cos(-.3),Math.sin(-.3),0],cross=[.14,.43,.89];
    for(const [r,w] of [[.93,.43],[1.10,.62],[1.25,.49],[1.36,.31]])ring(s,r,major,cross,1,w,28);
    const little=[-.86,-.79,.16],m=s.path(Array.from({length:6},(_,i)=>[
      little[0]+.11*Math.cos(i*TAU/6),little[1]+.11*Math.sin(i*TAU/6),little[2]]),true,.88);
    for(const z of [.29,.05]){const pole=s.point(little[0],little[1],z);for(const id of m)s.line(id,pole,.34);}
    for(const [x,y,z] of [[.81,-.85,-.21],[1.08,.76,-.35],[-1.1,.62,.1]])s.path([[x-.07,y,z],[x+.07,y,z]],false,.61);
  }
  function infinity(s){
    // Differing z at the central crossing makes the ribbon pass over itself.
    const n=44,pairs=[];
    function center(t){return [1.12*Math.sin(t),.53*Math.sin(2*t),.24*Math.cos(t)+.14*Math.sin(2*t)];}
    for(let i=0;i<n;i++){
      const t=i*TAU/n,[x,y,z]=center(t);
      const dx=1.12*Math.cos(t),dy=1.06*Math.cos(2*t),norm=Math.hypot(dx,dy);
      const nx=-dy/norm,ny=dx/norm,w=.125+.03*Math.sin(t)*Math.sin(t);
      pairs.push([
        s.point(x+nx*w,y+ny*w,z+.095),s.point(x-nx*w,y-ny*w,z-.095),
        s.point(x+nx*w,y+ny*w,z-.03),s.point(x-nx*w,y-ny*w,z-.19)
      ]);
    }
    for(let i=0;i<n;i++){
      const [a,b,c,d]=pairs[i], [e,f,g,h]=pairs[(i+1)%n];
      s.line(a,e,.98);s.line(b,f,.91);s.line(c,g,.42);s.line(d,h,.41);
      if(i%2===0){s.line(a,b,.78);s.line(a,c,.39);s.line(b,d,.39);s.line(b,e,.34);}
      s.face(a,b,e);s.face(b,e,f);
    }
  }
  function snowflake(s){
    const hub=s.point(0,0,.18), rear=s.point(0,0,-.18);
    const tip=(angle,r,side,z)=>[
      r*Math.cos(angle)-side*Math.sin(angle),r*Math.sin(angle)+side*Math.cos(angle),z
    ];
    for(let i=0;i<6;i++){
      const a=i*TAU/6-Math.PI/2;
      const profile=[[.1,0,.13],[.38,.07,.11],[.71,.053,.09],[.96,.035,.077],[1.21,0,.012],
        [.96,-.035,.077],[.71,-.053,.09],[.38,-.07,.11]];
      const A=s.path(profile.map(([r,b,z])=>tip(a,r,b,z)),true,.92);
      const B=s.path(profile.map(([r,b,z])=>tip(a,r,b,-z)),true,.42);
      A.forEach((node,j)=>{s.line(node,B[j],.38);if(j%2===0){s.line(hub,node,.29);s.line(rear,B[j],.24);}});
      for(const side of [-1,1])for(const [r,l] of [[.41,.31],[.69,.255],[.91,.185]]){
        const stem=tip(a,r,0,.11), end=tip(a,r+l*.46,l*side,.16);
        const B=s.path([stem,tip(a,r+.035,side*.065,.24),end,tip(a,r+.07,side*.08,-.09)],true,.65);
        s.line(B[0],B[2],.7);s.face(B[0],B[1],B[2]);
      }
    }
    for(const r of [.21,.32])ring(s,r,[1,0,0],[0,1,0],1,.55,6);
  }
  function crane(s){
    // Folded wings, tall neck and a short split beak: the surfaces are openly faceted.
    const center=s.point(0,.08,0),chest=s.point(.19,.20,.12),belly=s.point(-.04,.19,-.28);
    const tail=s.point(-.96,.53,-.37),tailFold=s.point(-.49,.35,-.10);
    for(const id of [chest,belly]){s.line(id,center,.78);s.line(id,tailFold,.53);}
    s.line(tailFold,tail,.91);s.line(belly,tail,.65);s.face(center,belly,tailFold);s.face(belly,tailFold,tail);
    const neck=s.point(.39,-.61,.06),nFold=s.point(.29,-.46,-.07);
    const skull=s.point(.62,-.71,.08),beak=s.point(.91,-.53,.11),rim=s.point(.58,-.55,.10);
    for(const [x,y] of [[center,neck],[chest,nFold],[neck,nFold],[neck,skull],[nFold,rim],[rim,neck],[rim,beak],[skull,beak]])s.line(x,y,.83);
    s.face(center,chest,neck);s.face(chest,nFold,neck);s.face(neck,skull,beak);s.face(neck,rim,beak);
    const wingProfiles=[
      [[-.23,.09,-.45],[-.91,-.31,-.71],[-1.19,-.76,-.38],[-.6,-.57,-.25],[-.31,-.33,-.11]],
      [[.10,.06,.48],[1.03,-.15,.67],[1.25,-.48,.58],[.68,-.35,.22],[.25,-.18,.13]]
    ];
    for(const path of wingProfiles){
      const nodes=s.path(path,true,.92);
      s.line(center,nodes[0],.91);s.line(center,nodes[4],.71);
      s.line(nodes[0],nodes[2],.72);s.line(nodes[2],nodes[4],.51);
      s.line(chest,nodes[0],.45);
      s.face(center,nodes[0],nodes[4]);s.face(nodes[0],nodes[1],nodes[2]);s.face(nodes[0],nodes[2],nodes[4]);
      s.face(nodes[2],nodes[3],nodes[4]);
    }
  }
  const styles=Object.freeze(['wire','voxel','cartoon','ink','porcelain','metal','neon','paper','cel','blueprint','stained','obsidian','wood']);
  const families=Object.freeze({
    'Письма и подарки':['letter','lantern','present','coffee','cupcake','candle','key','gothheart'],
    'Животные':['cat','fox','bear','rabbit','duck','owl','frog','whale','fish','turtle'],
    'Зелёный мир':['mushroom','cactus','tree','pine','palm'],
    'В небе':['cloud','sun','comet','rocket','ufo'],
    'Маленькие места':['castle','cottage','bridge','carousel'],
    'Ателье воспоминаний':['camera','compass','hourglass','gramophone','typewriter'],
    'У воды и в сумерках':['seashell','jellyfish','firefly','swan']
  });
  const hue=Object.freeze({
    cream:'#fff0c8',rose:'#ef8d9d',peach:'#e99967',amber:'#edbf64',wood:'#ad7860',dirt:'#70534e',
    teal:'#71c2b0',leaf:'#8bc579',green:'#5c9d76',blue:'#70abd3',navy:'#50699b',lavender:'#b2a0d8',
    snow:'#e2e6eb',ink:'#3e354b',pink:'#eca8c0',red:'#d86675',berry:'#d74978',blush:'#f7739c',plum:'#8d2d60'
  });
  const Q=(x,y,z,w,h,d,color)=>['bevel',x,y,z,w,h,d,color];
  const B=(x,y,z,w,h,d,color)=>['box',x,y,z,w,h,d,color];
  const E=(x,y,z,w,h,d,color)=>['orb',x,y,z,w,h,d,color];
  const C=(x,y,z,w,h,d,color,top=.12)=>['cone',x,y,z,w,h,d,color,top];
  const D=(x,y,z,w,h,d,color,top=1)=>['disc',x,y,z,w,h,d,color,top];
  const eyes=(y,z,x=.18)=>[-x,x].map(a=>E(a,y,z,.105,.135,.075,'ink'));
  const pair=(fn,x)=>[-x,x].map(fn);
  const primitives={
    letter:['Конверт',()=>[Q(0,.05,0,1.85,1.17,.34,'cream'),D(0,.16,.255,.31,.31,.14,'red')]],
    gothheart:['Готическое сердце',()=>[B(0,-.02,.488,.095,.56,.10,'cream'),B(0,-.12,.50,.36,.085,.10,'cream'),...pair(x=>B(x,-.12,.50,.066,.19,.09,'amber'),.18),B(0,-.32,.49,.19,.064,.1,'amber'),B(0,.27,.49,.18,.060,.1,'amber'),...pair(x=>D(x,-.36,.42,.12,.12,.12,'amber'),.50)]],
    lantern:['Фонарь',()=>[B(0,.62,0,1,.20,1,'navy'),C(0,-.44,0,1.08,.30,1.08,'navy',.54),B(0,.09,0,.65,.98,.65,'amber'),...[-.37,.37].flatMap(x=>[-.37,.37].map(z=>B(x,.08,z,.14,.98,.14,'ink'))),B(0,-.74,0,.42,.14,.18,'navy'),...pair(x=>B(x,-.61,0,.11,.20,.18,'navy'),.20)]],
    present:['Подарок',()=>[Q(0,.20,0,1.28,.99,1.12,'berry'),Q(0,-.385,0,1.43,.24,1.27,'rose'),Q(0,.185,.554,.22,1,.055,'cream'),Q(0,.185,-.554,.22,1,.055,'cream'),Q(.636,.185,0,.055,1,.22,'cream'),Q(-.636,.185,0,.055,1,.22,'cream'),Q(0,-.513,0,.27,.055,1.24,'amber'),Q(0,-.513,0,1.38,.055,.23,'amber'),...pair(x=>D(x,-.66,0,.49,.27,.43,'amber',.68),.24),E(0,-.59,.015,.26,.24,.43,'cream')]],
    cat:['Кот',()=>[E(0,.30,0,.92,.98,.78,'peach'),E(0,-.27,.12,1.04,.81,.83,'peach'),...pair(x=>C(x,-.76,.13,.35,.45,.37,'peach'),.33),...eyes(-.28,.53),E(0,-.10,.55,.13,.1,.1,'rose'),...pair(x=>E(x,.64,.28,.35,.24,.46,'cream'),.27),E(.62,.28,-.10,.25,.66,.24,'peach')]],
    fox:['Лиса',()=>[E(0,.33,-.10,.83,.74,1.02,'red'),E(0,-.24,.20,.95,.76,.70,'peach'),...pair(x=>C(x,-.66,.19,.39,.50,.32,'red'),.32),E(0,-.09,.52,.54,.33,.48,'cream'),...eyes(-.25,.52),E(0,-.10,.77,.21,.16,.12,'ink'),E(.62,.47,-.18,.54,.59,.43,'peach'),E(.75,.20,-.22,.31,.31,.33,'cream')]],
    bear:['Медвежонок',()=>[E(0,.38,0,1.19,.85,1.00,'wood'),E(0,-.25,.07,1.09,.92,.85,'wood'),...pair(x=>E(x,-.62,.08,.32,.32,.35,'dirt'),.42),...eyes(-.24,.46),E(0,-.06,.48,.53,.32,.32,'cream'),E(0,-.12,.66,.22,.13,.10,'ink'),...pair(x=>E(x,.70,.25,.36,.24,.35,'dirt'),.37)]],
    rabbit:['Кролик',()=>[E(0,.40,-.07,.83,.80,.75,'lavender'),E(0,-.14,.14,.78,.64,.72,'snow'),...pair(x=>E(x,-.67,.13,.24,.72,.27,'lavender'),.20),...pair(x=>E(x,-.68,.26,.12,.46,.10,'pink'),.20),...eyes(-.19,.48,.14),E(0,-.03,.53,.14,.12,.10,'rose'),...pair(x=>E(x,.70,.27,.32,.21,.42,'snow'),.26),E(0,.55,-.50,.37,.29,.32,'snow')]],
    duck:['Утка',()=>[E(0,.35,0,1.05,.72,1.42,'amber'),E(0,-.28,.33,.73,.75,.73,'amber'),E(0,-.14,.74,.49,.22,.46,'peach'),...eyes(-.32,.65,.13),...pair(x=>E(x,.33,.04,.35,.43,.73,'cream'),.42),E(0,.27,-.73,.37,.36,.42,'amber')]],
    owl:['Сова',()=>[E(0,.16,0,1.06,1.41,.90,'wood'),...pair(x=>C(x,-.53,.02,.39,.47,.40,'dirt'),.36),E(0,.40,.40,.65,.74,.23,'cream'),...pair(x=>E(x,-.20,.43,.43,.46,.22,'cream'),.24),...eyes(-.21,.58,.24),C(0,.06,.55,.25,.25,.19,'amber',.76),...pair(x=>E(x,.28,0,.29,.73,.53,'dirt'),.47)]],
    frog:['Лягушка',()=>[E(0,.39,-.07,1.03,.72,.84,'green'),E(0,-.05,.20,1.12,.51,.79,'leaf'),...pair(x=>E(x,-.40,.22,.37,.40,.43,'leaf'),.34),...pair(x=>E(x,-.42,.41,.29,.26,.14,'cream'),.34),...eyes(-.42,.49,.34),...pair(x=>E(x,.57,.31,.46,.23,.60,'green'),.43)]],
    whale:['Кит',()=>[E(-.25,.05,0,1.18,.76,.80,'blue'),C(.49,.04,0,.45,.41,.54,'blue',.8),E(.74,-.06,.18,.45,.21,.60,'navy'),E(.74,-.06,-.18,.45,.21,.60,'navy'),E(-.30,.36,0,.85,.22,.62,'snow'),...pair(z=>E(-.48,.04,z,.13,.12,.10,'ink'),.36),E(-.12,-.55,0,.13,.48,.13,'teal'),E(-.11,-.78,0,.38,.14,.25,'blue')]],
    fish:['Рыбка',()=>[E(-.29,0,0,1.00,.81,.53,'peach'),B(-.16,0,0,.15,.68,.58,'cream'),E(.58,-.24,0,.42,.49,.20,'red'),E(.58,.23,0,.42,.48,.20,'red'),...pair(z=>E(-.55,-.1,z,.14,.15,.09,'ink'),.22),E(-.23,-.47,0,.35,.35,.22,'amber')]],
    turtle:['Черепашка',()=>[E(0,.20,-.04,1.24,.70,1.17,'green'),E(0,.35,.03,1.28,.22,1.18,'leaf'),E(0,.25,.73,.53,.40,.49,'leaf'),...eyes(.22,.91,.13),...pair(x=>E(x,.45,.43,.36,.24,.39,'teal'),.58),...pair(x=>E(x,.45,-.45,.30,.23,.37,'teal'),.55)]],
    mushroom:['Гриб',()=>[C(0,.33,0,.50,1,.50,'cream',.61),E(0,-.39,0,1.58,.73,1.58,'red'),E(-.37,-.52,.35,.21,.13,.23,'snow'),E(.34,-.61,.20,.24,.12,.21,'snow'),E(.08,-.48,-.43,.20,.12,.21,'cream'),B(0,.84,0,1.32,.11,.95,'green')]],
    cactus:['Кактус',()=>[C(0,.62,0,.75,.37,.75,'peach',1.26),B(0,.42,0,.88,.12,.84,'dirt'),E(0,-.14,0,.47,1.19,.43,'green'),...pair(x=>B(x,.07,0,.27,.23,.22,'leaf'),.32),E(-.46,-.10,0,.25,.62,.26,'leaf'),E(.48,-.21,0,.27,.79,.28,'green'),E(.47,-.65,0,.36,.19,.30,'rose')]],
    tree:['Дерево',()=>[C(0,.31,0,.38,.99,.37,'wood',.73),E(0,-.39,0,1.12,.91,1.14,'green'),E(-.46,-.14,.05,.76,.72,.82,'leaf'),E(.45,-.25,.04,.78,.70,.78,'teal'),E(-.28,-.36,.47,.17,.18,.17,'red'),E(.34,-.34,.42,.16,.16,.17,'amber')]],
    pine:['Ёлка',()=>[C(0,.62,0,.32,.41,.36,'wood',.82),C(0,.18,0,1.52,.63,1.48,'green'),C(0,-.22,0,1.17,.64,1.13,'teal'),C(0,-.58,0,.81,.57,.77,'leaf')]],
    palm:['Пальма',()=>[C(-.12,.36,0,.31,.85,.32,'wood',.72),C(.01,-.14,0,.27,.60,.23,'peach',.68),...pair(x=>E(x,-.62,0,1.01,.26,.47,'green'),.51),...pair(z=>E(.15,-.68,z,.48,.23,.84,'leaf'),.40),E(.14,-.42,.25,.30,.34,.31,'dirt'),E(-.12,.80,0,1.13,.20,.84,'amber')]],
    cloud:['Облако',()=>[E(-.54,.08,.02,.57,.56,.54,'snow'),E(-.14,-.10,0,.89,1.0,.76,'snow'),E(.41,.01,0,.88,.74,.75,'cream'),E(.04,.17,.08,1.30,.44,.71,'lavender'),...[-.51,-.07,.40].map((x,i)=>C(x,.57+i%2*.12,.08,.15,.33,.16,'blue',.41))]],
    sun:['Солнце',()=>[E(0,0,0,1.03,1.03,.69,'amber'),...Array.from({length:8},(_,i)=>E(.71*Math.cos(i*TAU/8),.71*Math.sin(i*TAU/8),0,i%2?.30:.38,i%2?.29:.37,.27,'peach'))]],
    comet:['Комета',()=>[E(-.47,.32,.08,.69,.65,.74,'cream'),E(-.11,.10,-.03,.64,.52,.52,'amber'),E(.31,-.17,-.10,.77,.35,.38,'peach'),E(.70,-.41,-.15,.65,.23,.26,'rose'),E(.26,.27,.11,.49,.23,.20,'peach'),E(.62,.15,.10,.41,.18,.15,'amber')]],
    rocket:['Ракета',()=>[C(0,-.56,0,.69,.60,.69,'red'),C(0,.05,0,.70,.83,.69,'snow',1),E(0,-.05,.35,.33,.32,.12,'blue'),...pair(x=>C(x,.34,0,.34,.63,.30,'red',.16),.44),B(0,.52,0,.48,.17,.48,'navy'),C(0,.73,0,.26,.37,.26,'amber',1.7)]],
    ufo:['Тарелка',()=>[E(0,-.27,0,.89,.72,.90,'teal'),E(0,.07,0,1.76,.42,1.37,'navy'),E(0,.29,0,1.20,.23,.95,'lavender'),...Array.from({length:6},(_,i)=>E(.68*Math.cos(i*TAU/6),.20,.53*Math.sin(i*TAU/6),.15,.16,.15,'amber'))]],
    castle:['Замок',()=>[B(0,.39,0,1.42,.75,.85,'lavender'),...pair(x=>B(x,.06,.22,.42,1.37,.43,'snow'),.67),...pair(x=>C(x,-.76,.22,.61,.52,.60,'navy'),.67),B(0,.52,.43,.40,.49,.12,'ink'),B(0,-.11,-.08,.21,.31,.13,'red'),...pair(x=>B(x,.16,.45,.13,.31,.08,'ink'),.67)]],
    cottage:['Домик',()=>[B(0,.37,0,1.34,.74,1.00,'cream'),C(0,-.24,0,1.57,.63,1.25,'red',.052),B(.38,-.38,-.27,.22,.72,.24,'wood'),B(.23,.46,.52,.25,.48,.10,'dirt'),B(-.28,.25,.52,.37,.34,.09,'blue'),B(-.28,.25,.59,.05,.35,.05,'snow')]],
    bridge:['Мостик',()=>[B(0,.06,0,1.82,.21,.67,'wood'),...pair(x=>B(x,.45,0,.26,.81,.74,'dirt'),.71),...pair(z=>B(0,-.32,z,1.87,.13,.13,'wood'),.36),...[-.75,-.27,.27,.75].flatMap(x=>pair(z=>B(x,-.17,z,.11,.42,.11,'peach'),.35)),B(0,.77,0,1.46,.15,.73,'blue')]],
    coffee:['Кофе',()=>[C(-.14,.24,0,.99,.87,.92,'cream',1.14),E(-.14,-.21,0,1.12,.16,1.00,'wood'),B(.65,-.12,0,.37,.16,.23,'cream'),B(.78,.14,0,.17,.47,.24,'cream'),B(.64,.33,0,.37,.14,.23,'cream'),E(-.16,.73,0,1.33,.16,1.09,'peach'),...pair(x=>E(x,-.64,.1,.10,.38,.12,'snow'),.18)]],
    cupcake:['Капкейк',()=>[C(0,.41,0,.80,.68,.76,'peach',1.51),E(0,-.06,0,1.18,.46,1.08,'rose'),E(0,-.34,0,.77,.46,.73,'pink'),E(0,-.55,0,.44,.35,.44,'cream'),E(0,-.79,0,.27,.27,.27,'red')]],
    candle:['Свеча',()=>[E(0,.66,0,1.16,.19,1.02,'wood'),C(0,.21,0,.56,.82,.54,'cream',1),B(0,-.29,0,.09,.18,.09,'ink'),C(0,-.58,0,.31,.45,.31,'amber'),E(0,-.45,.09,.16,.18,.16,'peach')]],
    key:['Ключ',()=>[...Array.from({length:10},(_,i)=>E(-.45+.29*Math.cos(i*TAU/10),-.19+.28*Math.sin(i*TAU/10),0,.23,.23,.24,'amber')),B(.27,-.19,0,1.06,.20,.22,'amber'),B(.68,-.01,0,.16,.40,.22,'peach'),B(.45,-.09,0,.16,.24,.22,'amber')]],
    camera:['Фотоаппарат',()=>[
      B(0,.10,-.12,1.62,.94,.69,'navy'),B(0,-.29,-.10,1.63,.18,.67,'snow'),B(-.54,-.45,-.06,.36,.20,.39,'ink'),
      D(.10,.07,.26,.85,.85,.35,'ink'),D(.10,.07,.46,.66,.66,.15,'snow'),D(.10,.07,.55,.50,.50,.13,'blue'),
      E(.03,-.01,.63,.14,.14,.09,'teal'),B(-.57,-.11,.30,.24,.23,.09,'amber'),B(.57,-.42,-.07,.20,.11,.22,'red')
    ]],
    compass:['Компас',()=>[
      D(0,.04,-.06,1.37,1.37,.41,'wood'),D(0,.04,.17,1.26,1.26,.14,'amber'),D(0,.04,.26,1.10,1.10,.11,'cream'),
      C(0,-.11,.34,.27,.60,.10,'red',.10),C(0,.28,.34,.23,.38,.10,'navy',3.2),
      E(0,.12,.40,.17,.17,.10,'ink'),...[-1,1].map(sign=>B(sign*.42,.04,.34,.12,.055,.09,'dirt')),
      B(0,.47,.34,.054,.12,.09,'dirt'),B(0,-.68,-.02,.21,.16,.25,'amber')
    ]],
    hourglass:['Песочные часы',()=>[
      C(0,-.61,0,1.13,.20,1.06,'wood',1),C(0,.61,0,1.14,.20,1.06,'wood',1),
      C(0,-.29,0,.19,.49,.18,'teal',4.35),C(0,.25,0,.86,.48,.79,'blue',.20),
      C(0,.34,.03,.69,.25,.66,'amber',.34),E(0,.00,.06,.13,.18,.13,'cream'),
      ...[-.47,.47].flatMap(x=>[-.26,.26].map(z=>B(x,0,z,.09,1.17,.09,'amber')))
    ]],
    seashell:['Ракушка',()=>[
      ...Array.from({length:8},(_,i)=>{
        const a=(i-3.5)*.27;
        return E(.72*Math.sin(a),-.21-.37*Math.cos(a),.14,.39,.55,.34,i%2?'pink':'peach');
      }),
      E(0,-.01,-.11,1.18,.63,.58,'rose'),E(0,.36,.05,.39,.53,.42,'peach'),D(0,.42,.19,.42,.30,.12,'cream')
    ]],
    jellyfish:['Медуза',()=>[
      E(0,-.40,0,1.32,.73,1.13,'lavender'),D(0,-.16,.08,1.05,.35,.74,'pink'),
      ...[-.47,-.22,.05,.30,.48].flatMap((x,i)=>[
        E(x,.15,(i%2-.5)*.5,.14,.61,.16,i%2?'blue':'lavender'),
        E(x+(i%2?.07:-.07),.57,(i%2-.5)*.46,.135,.53,.15,i%2?'teal':'pink')
      ])
    ]],
    carousel:['Карусель',()=>[
      C(0,.64,0,1.59,.19,1.55,'wood',1),C(0,-.61,0,1.57,.42,1.49,'rose',.13),B(0,-.06,0,.14,1.14,.14,'amber'),
      ...Array.from({length:4},(_,i)=>{
        const a=i*TAU/4,x=.57*Math.cos(a),z=.57*Math.sin(a),dx=x*.23,dz=z*.23;
        return [B(x,.05,z,.09,.93,.09,'amber'),E(x,.35,z,.28,.21,.24,i%2?'teal':'cream'),
          E(x+dx,.23,z+dz,.16,.22,.19,i%2?'blue':'peach')];
      }).flat(),E(0,-.91,0,.24,.23,.24,'cream')
    ]],
    gramophone:['Граммофон',()=>[
      B(-.14,.51,0,1.52,.43,1.23,'wood'),B(-.14,.72,0,1.62,.14,1.33,'dirt'),
      C(-.32,.25,.07,.88,.16,.82,'ink',1),C(-.32,.14,.07,.34,.10,.30,'red',1),
      B(.46,.19,-.35,.17,.48,.17,'amber'),B(.49,-.15,-.25,.21,.16,.46,'wood'),
      D(.42,-.29,.09,.37,.36,.37,'amber'),D(.40,-.29,.37,.81,.83,.36,'peach',.43),
      D(.40,-.29,.57,.69,.69,.10,'dirt'),E(.41,-.29,.64,.20,.20,.14,'ink')
    ]],
    firefly:['Банка со светлячками',()=>[
      C(0,.54,0,.98,.23,.97,'navy',1.08),C(0,-.46,0,.72,.31,.70,'teal',.88),
      C(0,-.64,0,.81,.19,.80,'wood',1),C(0,.05,0,.96,.84,.94,'blue',.91),
      ...[[-.26,-.13,.42],[.22,.01,.48],[.06,.28,.46],[-.32,.31,.27],[.29,-.25,.37],[.03,.47,.47]].map(([x,y,z],i)=>E(x,y,z,.17,.18,.15,i%2?'cream':'amber')),
      E(-.28,-.22,.47,.07,.40,.08,'teal')
    ]],
    typewriter:['Печатная машинка',()=>[
      B(0,.47,.08,1.57,.37,1.25,'navy'),B(0,.17,-.24,1.55,.40,.56,'ink'),B(0,-.07,-.34,1.62,.17,.18,'dirt'),
      B(0,-.47,-.37,1.07,.76,.097,'snow'),...[-.53,-.38,-.24].map(y=>B(-.05,y,-.299,.55,.045,.045,'ink')),
      ...[.12,.34,.54].flatMap((z,row)=>[-.50,-.25,0,.25,.50].map(x=>B(x,.27+row*.035,z,.15,.085,.13,'cream'))),
      B(0,.31,.72,.59,.09,.14,'peach'),B(-.84,.04,-.25,.15,.14,.17,'amber')
    ]],
    swan:['Лебедь',()=>[
      E(-.27,.34,-.03,1.33,.66,.85,'snow'),E(-.62,.10,.17,.72,.43,.40,'cream'),E(-.66,.13,-.21,.72,.38,.32,'snow'),
      ...[[.22,.28],[.39,.10],[.44,-.10],[.44,-.29],[.53,-.48]].map(([x,y],i)=>E(x,y,.04,.32-i*.018,.38,.31-i*.014,'snow')),
      E(.68,-.53,.05,.38,.29,.34,'cream'),E(.88,-.49,.05,.24,.13,.19,'amber'),
      E(.74,-.57,.19,.075,.075,.037,'ink'),E(-.85,.22,-.06,.32,.27,.29,'snow')
    ]]
  };
  for(const [id,[label]] of Object.entries(primitives))labels[id]=label;
  const factories={heart,stars,rain,moon,orbit,rose,butterfly,diamond,planet,infinity,snowflake,crane};
  const loopPeriods=Object.freeze({drift:TAU/.59,spin:13,rock:6.8,float:5.8,still:1});
  const loops=Object.freeze(Object.keys(loopPeriods));
  function loopPose(mode,seconds){
    const key=Object.hasOwn(loopPeriods,mode)?mode:'drift', period=loopPeriods[key];
    const time=Number(seconds);
    const phase=(Number.isFinite(time)?((time%period)+period)%period:0)*TAU/period;
    if(key==='spin')return {yaw:phase,pitch:.08*Math.sin(phase),height:0};
    if(key==='rock')return {yaw:.46*Math.sin(phase),pitch:.22*Math.sin(phase),height:0};
    if(key==='float')return {yaw:.20*Math.sin(phase),pitch:.105*Math.sin(phase*2),height:.14*Math.sin(phase)};
    return {yaw:key==='drift'?.21*Math.sin(phase):0,pitch:0,height:0};
  }
  const cube=[
    [[0,0,0],[0,1,0],[1,1,0],[1,0,0]],
    [[0,0,1],[1,0,1],[1,1,1],[0,1,1]],
    [[0,0,0],[0,0,1],[0,1,1],[0,1,0]],
    [[1,0,0],[1,1,0],[1,1,1],[1,0,1]],
    [[0,0,0],[1,0,0],[1,0,1],[0,0,1]],
    [[0,1,0],[0,1,1],[1,1,1],[1,1,0]]
  ];
  const direction=[[0,0,-1],[0,0,1],[-1,0,0],[1,0,0],[0,-1,0],[0,1,0]];
  const cubeLight=[.7,1,.76,.90,1.08,.66];
  function surface(){
    const out=sculpture(),seen=new Map(),edges=new Set();
    out.materials=[];out.polygons=[];
    return {out,polygon(vertices,color,light,wire=true){
      const ids=vertices.map(v=>{
        const key=v.map(x=>Math.round(x*1e5)).join('/');
        if(!seen.has(key))seen.set(key,out.point(...v));
        return seen.get(key);
      });
      if(new Set(ids).size!==ids.length)return;
      out.polygons.push({ids,color,light});
      for(let j=1;j<ids.length-1;j++){
        out.face(ids[0],ids[j],ids[j+1]);out.materials.push({color,light});
      }
      if(wire)for(let i=0;i<ids.length;i++){
        const a=ids[i],b=ids[(i+1)%ids.length],key=[Math.min(a,b),Math.max(a,b)].join('/');
        if(!edges.has(key)){edges.add(key);out.line(a,b,.72);}
      }
    }};
  }
  function bevel(mesh,x,y,z,w,h,d,color){
    const q=Math.min(.10,w*.19,h*.24,d*.43), a=w*.5,b=h*.5,c=d*.5;
    const ring=(edge,z1)=>[[-a+q,-b+edge],[a-q,-b+edge],[a-edge,-b+q],[a-edge,b-q],[a-q,b-edge],[-a+q,b-edge],[-a+edge,b-q],[-a+edge,-b+q]].map(([u,v])=>[x+u,y+v,z+z1]);
    const rows=[ring(q*.77,-c),ring(0,-c+q),ring(0,c-q),ring(q*.77,c)];
    mesh.polygon(rows[0].slice().reverse(),color,.76);
    mesh.polygon(rows[3],color,1.07);
    for(let r=0;r<3;r++)for(let i=0;i<8;i++){
      const j=(i+1)%8;
      mesh.polygon([rows[r][i],rows[r][j],rows[r+1][j],rows[r+1][i]],color,[1.1,1.0,.94,.76,.67,.72,.79,1.01][i]+(r-1)*.055);
    }
  }
  function solid(parts,type){
    const mesh=surface();
    if(type==='letter'){
      // The folded front is a pair of explicit paper planes, not a floating cone.
      mesh.polygon([[-.79,.56,.174],[0,-.055,.174],[.79,.56,.174]],'snow',1.04);
      mesh.polygon([[-.845,-.466,.18],[.845,-.466,.18],[0,.224,.18]],'wood',.91);
      mesh.polygon([[-.82,-.477,.186],[.82,-.477,.186],[0,.174,.186]],'cream',1.09);
    }
    if(type==='gothheart')filledHeart(true,mesh);
    for(const [type,x,y,z,w,h,d,color,top] of parts){
      if(type==='bevel'){bevel(mesh,x,y,z,w,h,d,color);continue;}
      if(type==='box'){
        cube.forEach((face,i)=>mesh.polygon(face.map(([a,b,c])=>[x+w*(a-.5),y+h*(b-.5),z+d*(c-.5)]),color,cubeLight[i]));
        continue;
      }
      const frustum=type==='cone'||type==='disc',segments=type==='disc'?12:type==='cone'?7:8,rings=frustum?2:5;
      const rows=Array.from({length:rings},(_,row)=>{
        const pos=row/(rings-1),angle=(pos-.5)*Math.PI;
        const radius=frustum?top+(1-top)*pos:(.04+.96*Math.cos(angle));
        return Array.from({length:segments},(_,i)=>{
          const a=TAU*i/segments;
          if(type==='disc')return [x+w*.5*radius*Math.cos(a),y+h*.5*radius*Math.sin(a),z-d*.5*(pos*2-1)];
          return [x+w*.5*radius*Math.cos(a),y+h*.5*(frustum?pos*2-1:Math.sin(angle)),z+d*.5*radius*Math.sin(a)];
        });
      });
      const face=(vertices,brightness)=>{
        const [a,b,c]=vertices,v=b.map((n,i)=>n-a[i]),w=c.map((n,i)=>n-a[i]);
        const normal=[v[1]*w[2]-v[2]*w[1],v[2]*w[0]-v[0]*w[2],v[0]*w[1]-v[1]*w[0]];
        const offset=[x,y,z].map((n,i)=>vertices.reduce((sum,u)=>sum+u[i],0)/vertices.length-n);
        if(normal.some(Boolean)&&normal.reduce((sum,n,i)=>sum+n*offset[i],0)<0)vertices.reverse();
        mesh.polygon(vertices,color,brightness);
      };
      for(let r=0;r<rings-1;r++)for(let i=0;i<segments;i++){
        const j=(i+1)%segments;
        face([rows[r][i],rows[r+1][i],rows[r+1][j],rows[r][j]],.86+Math.sin((i+.5)*TAU/segments)*.12+(r<rings/2?.04:-.04));
      }
      face(rows[0].slice(),1);
      face(rows.at(-1).slice(),.72);
    }
    return mesh.out;
  }
  // Smooth and block styles use actual volumes for the default heart. The
  // original line drawing stays untouched for legacy wire gifts.
  const heartOutline=Array.from({length:32},(_,i)=>{
    const t=i*TAU/32,x=Math.sin(t);
    return [.99*x*x*x,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/17-.07];
  });
  function filledHeart(goth=false,mesh=surface()){
    const shape=(scale,z)=>heartOutline.map(([x,y])=>[x*scale,.12+(y-.12)*scale,z]);
    const rows=[shape(.76,-.42),shape(1,-.12),shape(1,.16),shape(.84,.43)];
    for(let i=0;i<heartOutline.length;i++){
      const j=(i+1)%heartOutline.length;
      for(let r=0;r<rows.length-1;r++){
        const light=.88+Math.max(-.24,Math.cos(i*TAU/32)*.205);
        mesh.polygon([rows[r][i],rows[r][j],rows[r+1][j],rows[r+1][i]],goth?(r===0?'ink':r===1?'plum':'red'):(r===0?'plum':r===1?'berry':'blush'),light,false);
      }
    }
    mesh.polygon(rows[3],goth?'plum':'berry',1.06,goth);
    mesh.polygon(rows[0].slice().reverse(),goth?'ink':'plum',.87,goth);
    // A short glint rides on the same front plane, without triangulating the design.
    const shine=[[-.63,-.36,.432],[-.58,-.55,.432],[-.44,-.64,.432],[-.30,-.59,.432],[-.45,-.54,.432],[-.54,-.39,.432]];
    if(!goth)mesh.polygon(shine,'blush',1.15,false);
    return mesh.out;
  }
  function inHeart(x,y){
    let inside=false;
    for(let i=0,j=heartOutline.length-1;i<heartOutline.length;j=i++){
      const [ax,ay]=heartOutline[i],[bx,by]=heartOutline[j];
      if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
    }
    return inside;
  }
  const VOX=.23;
  function voxels(parts,classic,kind=''){
    const cells=new Map(),key=(x,y,z)=>[x,y,z].join('/');
    function add(x,y,z,color){cells.set(key(x,y,z),[x,y,z,color]);}
    if(kind==='heart'||kind==='gothheart'){
      for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){
        if(!inHeart(x*VOX,y*VOX))continue;
        const deep=inHeart(x*VOX/.81,(y*VOX-.12)/.81+.12);
        for(let z=deep?-2:-1;z<=(deep?2:1);z++)
          add(x,y,z,kind==='gothheart'?(z<0?'ink':'plum'):x<=-2&&y<=-1?'blush':z<0?'plum':'berry');
      }
      if(kind==='gothheart'){
        for(let j=-2;j<=1;j++)add(0,j,3,'cream');
        for(let i=-1;i<=1;i++)add(i,-1,3,'cream');
      }
    }else if(kind==='letter'){
      for(let x=-4;x<=4;x++)for(let y=-2;y<=2;y++)for(let z=-1;z<=1;z++){
        const fold=Math.abs(x);
        add(x,y,z,z===1&&y===1-Math.round(fold*.55)?'wood':z===1&&y>=1?'snow':'cream');
      }
      add(0,1,2,'red');
    }else if(kind==='present'){
      for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)for(let y=-2;y<=3;y++){
        if(y>-2&&(Math.abs(x)>2||Math.abs(z)>2))continue;
        add(x,y,z,x===0||z===0?'cream':y===-2?'rose':'berry');
      }
      for(const x of [-2,-1,0,1,2])add(x,x===0?-3:-4,0,'amber');
      add(-1,-3,0,'amber');add(1,-3,0,'amber');
    }else if(parts){
      for(const [type,x,y,z,w,h,d,color,top] of parts){
        let sample=0;
        const radius=(type==='cone'||type==='disc')?Math.max(1,top):1;
        const sx=w*radius/2,sy=h*(type==='disc'?radius:1)/2,sz=d*(type==='cone'?radius:1)/2;
        for(let i=Math.ceil((x-sx)/VOX);i<=Math.floor((x+sx)/VOX);i++)
          for(let j=Math.ceil((y-sy)/VOX);j<=Math.floor((y+sy)/VOX);j++)
            for(let k=Math.ceil((z-sz)/VOX);k<=Math.floor((z+sz)/VOX);k++){
              const a=(i*VOX-x)*2/w,b=(j*VOX-y)*2/h,c=(k*VOX-z)*2/d;
              if(type==='orb'&&a*a+b*b+c*c>1.10)continue;
              if(type==='cone'&&a*a+c*c>(top+(1-top)*(b+1)/2)**2)continue;
              if(type==='disc'&&a*a+b*b>(top+(1-top)*(1-c)/2)**2)continue;
              add(i,j,k,color);sample++;
            }
        if(!sample)add(Math.round(x/VOX),Math.round(y/VOX),Math.round(z/VOX),color);
      }
    }else{
      for(const [a,b,w] of classic.lines){
        if(w<.45)continue;
        const from=classic.points[a],to=classic.points[b],step=Math.max(1,Math.ceil(Math.hypot(...from.map((n,i)=>n-to[i]))/VOX*2));
        for(let i=0;i<=step;i++)add(...from.map((n,j)=>Math.round((n+(to[j]-n)*i/step)/VOX)),'rose');
      }
    }
    const mesh=surface();
    for(const [x,y,z,color] of cells.values())for(let i=0;i<6;i++){
      const [a,b,c]=direction[i];if(cells.has(key(x+a,y+b,z+c)))continue;
      mesh.polygon(cube[i].map(([dx,dy,dz])=>[(x+dx-.5)*VOX,(y+dy-.5)*VOX,(z+dz-.5)*VOX]),color,cubeLight[i],false);
    }
    return mesh.out;
  }
  function model(which,style='wire'){
    if(which==='heart'&&style==='voxel')return voxels(null,null,'heart');
    if(which==='heart'&&style!=='wire')return filledHeart();
    if(style==='voxel'&&['gothheart','letter','present'].includes(which))return voxels(null,null,which);
    if(Object.hasOwn(primitives,which)){
      const parts=primitives[which][1]();
      return style==='voxel'?voxels(parts):solid(parts,which);
    }
    const out=sculpture();
    (Object.hasOwn(factories,which)?factories[which]:heart)(out);
    return style!=='wire'?voxels(null,out):out;
  }
  function modelColor(accent,color,light){
    const raw=hue[color]||accent;
    const mix=(i)=>Math.round(clamp((parseInt(raw.slice(i,i+2),16)*.68+parseInt(accent.slice(i,i+2),16)*.32)*light,0,255));
    return 'rgb('+[1,3,5].map(mix).join(',')+')';
  }
  function rotate(v, pitch, yaw) {
    const [x,y,z]=v, cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
    const xx=x*cy+z*sy, zz=z*cy-x*sy;
    return [xx,y*cx-zz*sx, y*sx+zz*cx];
  }
  function project(v,pitch,yaw){const [x,y,z]=rotate(v,pitch,yaw),scale=3.5/(3.5-z);return [x*scale,y*scale,z];}
  function path(ctx,poly){
    ctx.beginPath();ctx.moveTo(poly[0][0],poly[0][1]);
    for(let i=1;i<poly.length;i++)ctx.lineTo(poly[i][0],poly[i][1]);
    ctx.closePath();
  }
  function wash(ctx,poly,stops){
    if(typeof ctx.createLinearGradient!=='function')return stops[0][1];
    const xs=poly.map(v=>v[0]),ys=poly.map(v=>v[1]);
    const x=Math.min(...xs),y=Math.min(...ys);
    const gradient=ctx.createLinearGradient(x,y,Math.max(...xs)+.05,Math.max(...ys)+.05);
    for(const [t,color] of stops)gradient.addColorStop(t,color);
    return gradient;
  }
  function inset(poly,factor,x=0,y=0){
    const mx=poly.reduce((s,v)=>s+v[0],0)/poly.length,my=poly.reduce((s,v)=>s+v[1],0)/poly.length;
    return poly.map(([a,b])=>[mx+(a-mx)*factor+x,my+(b-my)*factor+y]);
  }
  function paintFace(ctx,poly,style,base,color,light,facing,accent){
    const fill=(value,vertices=poly)=>{path(ctx,vertices);ctx.fillStyle=value;ctx.fill();};
    const stroke=(value,size,vertices=poly)=>{path(ctx,vertices);ctx.lineWidth=size;ctx.strokeStyle=value;ctx.stroke();};
    switch(style){
      case 'ink':
        fill(light>.96?'#fff1dc':'#c3a9ad');stroke('#321932',1.2);
        if(light<.96)stroke(base,.8,inset(poly,.74));
        return;
      case 'porcelain':
        fill(wash(ctx,poly,[[0,'#fff9ee'],[.47,base],[1,'#837ea3']]));
        if(facing>.78&&light>.94)stroke('#fff6ed',.65,inset(poly,.83));return;
      case 'metal':
        fill(wash(ctx,poly,[[0,'#362d44'],[.29,base],[.47,'#fffbed'],[.56,'#6d6382'],[.78,base],[1,'#252135']]));
        return;
      case 'neon':
        fill('#1a1426');stroke('#652b61',3.0);stroke(base,1.15);return;
      case 'paper':
        fill('#473043');fill(base,inset(poly,.98,-.25,-.55));
        if(facing>.46)stroke('rgba(255,231,203,.5)',.7,inset(poly,.88,-.18,-.38));return;
      case 'cel':
        fill(base);stroke(base,1.05);
        if(facing<.37)stroke('#37243d',1.15);return;
      case 'blueprint':
        fill('#192e4e');stroke(accent,.86);
        if(facing>.72&&poly.length>=4)stroke('#367393',.6,inset(poly,.74));return;
      case 'stained':
        fill(wash(ctx,poly,[[0,'#fae7cb'],[.34,base],[1,'#6d2456']]));
        stroke('#2e1934',1.2);return;
      case 'obsidian':
        fill(wash(ctx,poly,[[0,'#1b1622'],[.63,'#292038'],[.90,facing>.78?base:'#413452'],[1,'#161221']]));
        if(facing<.35)stroke('#857499',.73);return;
      case 'wood':
        fill(wash(ctx,poly,[[0,'#bf895f'],[.36,'#e8b787'],[1,color==='cream'?'#ca976a':'#704630']]));
        if(facing>.70&&poly.length>=4){stroke('rgba(94,54,39,.46)',.85,inset(poly,.72));stroke(base,.62,inset(poly,.47));}return;
      default:
        fill(base);stroke(style==='voxel'?'rgba(37,15,35,.72)':base,style==='voxel'?.88:.80);
    }
  }
  function mount(container,options={}) {
    const doc=container.ownerDocument;
    const view=doc.defaultView ?? window;
    const canvas=doc.createElement('canvas'), stage=doc.createElement('div'), hint=doc.createElement('span');
    const ctx=canvas.getContext('2d');
    if(!ctx)return null;
    stage.className='lgo-stage';
    hint.className='lgo-hint';hint.textContent='Перетащи или используй стрелки';
    canvas.className='lgo-canvas';canvas.tabIndex=0;canvas.setAttribute('role','application');
    const buttons=doc.createElement('div');buttons.className='lgo-turns';
    const turnButtons=[['↶','Повернуть влево',-.25],['↻','Повернуть вправо',.25]].map(([label,name,delta])=>{
      const button=doc.createElement('button');button.type='button';button.textContent=label;button.setAttribute('aria-label',name);buttons.append(button);return [button,delta];
    });
    stage.append(canvas,hint,buttons);container.append(stage);
    let shape='', mesh, modelStyle='wire', accent='#f7be9d', reduced=false,motion='',modelLoop='drift',progress=0,time=0,lastPaintTime=-1;
    let pitch=.06,yaw=-.13,manualHeight=0,width=0,height=0,dpr=1,drag=null,manual=false,cache='',paints=new Map();
    const controls=[];
    function on(el,name,fn,opts){el.addEventListener(name,fn,opts);controls.push(()=>el.removeEventListener(name,fn,opts));}
    function size(){
      const rect=stage.getBoundingClientRect(), nextW=Math.round(rect.width),nextH=Math.round(rect.height),nextDpr=Math.min(2,view.devicePixelRatio||1);
      if(nextW<1||nextH<1)return false;
      if(nextW!==width||nextH!==height||nextDpr!==dpr){
        width=nextW;height=nextH;dpr=nextDpr;
        canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);cache='';
      }
      return true;
    }
    function autoPose(){return (!reduced&&!manual&&motion!=='still'&&motion!=='static'&&motion!=='none')?loopPose(modelLoop,time):{yaw:0,pitch:0,height:0};}
    function engage(){if(!manual){const pose=autoPose();yaw=(yaw+pose.yaw)%TAU;pitch=clamp(pitch+pose.pitch,-1.5,1.5);manualHeight=pose.height;manual=true;}}
    function draw(){
      if(!mesh || ((!width || !height) && !size()))return;
      const p=reduced||motion==='still'||motion==='static'||motion==='none'?1:progress;
      const pose=autoPose();
      const id=[p.toFixed(3),pose.yaw.toFixed(3),pose.pitch.toFixed(3),pose.height.toFixed(3),pitch,yaw,manualHeight].join('/');
      if(cache===id)return;
      cache=id;
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.clearRect(0,0,width,height);
      const scale=Math.min(width*.37,height*.34),centerX=width*.5,centerY=height*.47+(pose.height+manualHeight)*scale;
      if(width<30||height<30)return;
      const points=mesh.points.map(v=>{const [x,y,z]=project(v,pitch+pose.pitch,yaw+pose.yaw);return [centerX+x*scale,centerY+y*scale,z];});
      if(modelStyle!=='wire'&&mesh.materials){
        const paint=mesh.polygons.map(({ids,color,light})=>{
          const poly=ids.map(i=>points[i]),[a,b,c]=poly;
          const area=poly.reduce((sum,v,i)=>{const u=poly[(i+1)%poly.length];return sum+(v[0]-a[0])*(u[1]-a[1])-(v[1]-a[1])*(u[0]-a[0]);},0);
          if(area<=.01)return null;
          const facing=clamp(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/(Math.hypot(b[0]-a[0],b[1]-a[1])*Math.hypot(c[0]-a[0],c[1]-a[1])+1),0,1);
          return {poly,color,light,facing,depth:poly.reduce((sum,v)=>sum+v[2],0)/poly.length};
        }).filter(Boolean).sort((a,b)=>a.depth-b.depth);
        ctx.globalAlpha=1; // Opaque faces do not expose crossed rear edges.
        ctx.lineJoin='round';
        if(modelStyle==='blueprint'){
          const step=Math.max(12,Math.round(scale/7));ctx.beginPath();
          for(let x=centerX%step;x<width;x+=step){ctx.moveTo(x,0);ctx.lineTo(x,height);}
          for(let y=centerY%step;y<height;y+=step){ctx.moveTo(0,y);ctx.lineTo(width,y);}
          ctx.strokeStyle='rgba(116,168,217,.23)';ctx.lineWidth=.65;ctx.stroke();
        }
        for(const {poly,color,light,facing} of paint){
          const shade=modelStyle==='cel'?(light>.97?1.12:light>.83?.89:.68):light;
          const colorKey=color+'/'+shade;
          if(!paints.has(colorKey))paints.set(colorKey,modelColor(accent,color,shade));
          paintFace(ctx,poly,modelStyle,paints.get(colorKey),color,light,facing,accent);
        }
        ctx.globalAlpha=1;return;
      }
      const reach=clamp(p,0,1)*mesh.lines.length;
      ctx.strokeStyle=accent;ctx.fillStyle=accent;ctx.lineCap='round';
      if (p>.58 && mesh.faces.length){
        const faces=mesh.faces.map(([a,b,c])=>[points[a],points[b],points[c]]).sort((a,b)=>(a[0][2]+a[1][2]+a[2][2])-(b[0][2]+b[1][2]+b[2][2]));
        for(const [a,b,c] of faces){
          ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.closePath();
          ctx.globalAlpha=modelStyle==='cartoon'?.57:(p-.58)*(.11+(a[2]+b[2]+c[2]+3)*.013);ctx.fill();
        }
      }
      const available=mesh.lines.slice(0,Math.ceil(reach)).map(([a,b,w],i)=>[points[a],points[b],w,Math.min(1,reach-i)]);
      available.sort((a,b)=>(a[0][2]+a[1][2])-(b[0][2]+b[1][2]));
      for(const [a,b,w,seg] of available){
        const alpha=clamp(.22+w*.69+(a[2]+b[2])*.095,.08,.99);
        ctx.globalAlpha=modelStyle==='cartoon'?Math.min(1,alpha+.10):Math.min(1,alpha+.045);ctx.lineWidth=modelStyle==='cartoon'?(w>.68?2.6:1.75):w>.68?1.48:1.0;
        ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(a[0]+(b[0]-a[0])*seg,a[1]+(b[1]-a[1])*seg);ctx.stroke();
      }
      if(p>.48){
        ctx.globalAlpha=.81;
        for(let i=0;i<Math.min(Math.floor(p*points.length),points.length);i+=4){
          const [x,y,z]=points[i];if(z<-.12)continue;
          ctx.beginPath();ctx.arc(x,y,i%12===0?2.0:1.1,0,TAU);ctx.fill();
        }
      }
      ctx.globalAlpha=1;
    }
    function refresh(){if(size())draw();}
    function update(next={}){
      if(next.motif!==undefined||next.modelStyle!==undefined||!mesh){
        const value=Object.hasOwn(labels,next.motif)?next.motif:(next.motif===undefined&&shape?shape:'heart');
        const style=next.modelStyle===undefined?modelStyle:styles.includes(next.modelStyle)?next.modelStyle:'wire';
        if(value!==shape||style!==modelStyle||!mesh){
          const shapeChanged=value!==shape;
          shape=value;modelStyle=style;mesh=model(value,style);cache='';
          if(shapeChanged){pitch=.06;yaw=-.13;manualHeight=0;manual=false;}
          canvas.setAttribute('aria-label',labels[shape]+'. Перетаскивай или используй клавиши со стрелками, чтобы повернуть модель. Home сбрасывает поворот.');
        }
      }
      if(typeof next.accent==='string'&&/^#[\da-f]{6}$/i.test(next.accent)&&next.accent!==accent){accent=next.accent;paints.clear();cache='';}
      if(next.reduced!==undefined&&reduced!==Boolean(next.reduced)){reduced=Boolean(next.reduced);cache='';}
      if(next.motion!==undefined&&motion!==next.motion){motion=next.motion;cache='';}
      if(next.modelLoop!==undefined){
        const value=loops.includes(next.modelLoop)?next.modelLoop:'drift';
        if(value!==modelLoop){modelLoop=value;pitch=.06;yaw=-.13;manualHeight=0;manual=false;cache='';}
      }
      refresh();
    }
    function paint(arg, seconds){
      if(arg && typeof arg==='object'){
        if(typeof arg.reduced==='boolean' && reduced!==arg.reduced){reduced=arg.reduced;cache='';}
        seconds=arg.time;
        arg=typeof arg.cut==='number' ? arg.cut : (Number(arg.sceneTime)||0)/2.4;
      }
      progress=clamp(Number(arg)||0,0,1);time=Number(seconds)||0;
      if(modelStyle!=='wire'&&time>lastPaintTime&&time-lastPaintTime<1/30)return;
      lastPaintTime=time;draw();
    }
    on(canvas,'pointerdown',event=>{
      if(!event.isPrimary||(event.pointerType==='mouse'&&event.button!==0))return;
      const touch=event.pointerType==='touch';
      drag={id:event.pointerId,x:event.clientX,y:event.clientY,touch,locked:!touch};
      canvas.setPointerCapture?.(event.pointerId);
      if(!touch){engage();stage.classList.add('is-turning');draw();}
    });
    on(canvas,'pointermove',event=>{
      if(!drag||drag.id!==event.pointerId)return;
      const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
      if(!drag.locked){
        // Do not claim a predominantly vertical touch: pan-y stays native and
        // the browser may send pointercancel once the scroll actually begins.
        if(Math.abs(dx)<5||Math.abs(dx)<Math.abs(dy)*1.18)return;
        drag.locked=true;engage();stage.classList.add('is-turning');
      }
      yaw=(yaw+dx*.012)%TAU;
      if(!drag.touch)pitch=clamp(pitch+dy*.012,-1.5,1.5);
      drag.x=event.clientX;drag.y=event.clientY;draw();
    });
    const end=event=>{if(drag?.id!==event.pointerId)return;drag=null;stage.classList.remove('is-turning');draw();};
    for(const name of ['pointerup','pointercancel','lostpointercapture'])on(canvas,name,end);
    on(canvas,'keydown',event=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(event.key))return;
      event.preventDefault();
      if(event.key==='Home'){yaw=-.13;pitch=.06;manualHeight=0;manual=true;}
      else {
        engage();
        if(event.key==='ArrowLeft') yaw-=.16;
        else if(event.key==='ArrowRight') yaw+=.16;
        else if(event.key==='ArrowUp') pitch=clamp(pitch-.16,-1.5,1.5);
        else pitch=clamp(pitch+.16,-1.5,1.5);
      }
      draw();
    });
    for(const [button,delta] of turnButtons)on(button,'click',()=>{engage();yaw=(yaw+delta)%TAU;draw();});
    const observer=typeof view.ResizeObserver==='function'?new view.ResizeObserver(refresh):null;
    if(observer)observer.observe(stage);else on(view,'resize',refresh);
    update(options);
    return {update,paint,destroy(){observer?.disconnect();controls.forEach(fn=>fn());stage.remove();}};
  }
  return Object.freeze({mount,model,project,loopPose,loopPeriods,loops,styles,families,labels:Object.freeze(labels)});
});
