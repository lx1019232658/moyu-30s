const ink = '#35213b';
const colors = {
  pink:'#ffd8d5', light:'#fff8ec', peach:'#ffe6d9', lilac:'#dfd0ff', yellow:'#ffdb73',
  green:'#c5edcf', rose:'#ffaebe', brown:'#73465e', violet:'#594069'
};
const targetColors = {
  gold:['#ffe17d','#cc932f'], boss:['#ffb5c3','#dc7792'], shield:['#c5ebdf','#8bbfae'],
  transit:['#e8dcfe','#cbb8ed'], express:['#c5ebdf','#8bbfae'], ingredient:['#e4f0b3','#b1c373']
};

function drawScene(ctx, view, state, now, extra) {
  const targets = [];
  const {width, height, dpr, scale, left, top} = view;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.fillStyle = colors.peach;
  ctx.fillRect(0,0,width,height);
  ctx.setTransform(dpr*scale,0,0,dpr*scale,dpr*left,dpr*top);

  function box(x,y,w,h,fill,{r=12,shadow=0,stroke=ink}={}) {
    const path = offset => {
      const y0=y+offset, x1=x+w, y1=y0+h;
      ctx.beginPath();
      ctx.moveTo(x+r,y0);
      ctx.arcTo(x1,y0,x1,y1,r);
      ctx.arcTo(x1,y1,x,y1,r);
      ctx.arcTo(x,y1,x,y0,r);
      ctx.arcTo(x,y0,x1,y0,r);
      ctx.closePath();
    };
    if (shadow) { path(shadow); ctx.fillStyle=ink; ctx.fill(); }
    path(0); ctx.fillStyle=fill; ctx.fill();
    if (stroke) { ctx.strokeStyle=stroke; ctx.lineWidth=2; ctx.stroke(); }
  }

  function text(value,x,y,size=16,weight='bold',color=ink,align='center') {
    ctx.font=`${weight} ${size}px sans-serif`;
    ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;
    ctx.fillText(String(value),x,y);
  }

  function lines(value, size, maxWidth) {
    ctx.font=`bold ${size}px sans-serif`;
    const result=[];
    let line='';
    for (const char of Array.from(value)) {
      const hangingPunctuation=/[。，、；！？：）】]/.test(char);
      const limit=hangingPunctuation?maxWidth+size:maxWidth;
      if (line && ctx.measureText(line+char).width>limit) { result.push(line.replace(/\s+$/,'')); line=''; }
      line+=char;
    }
    if (line) result.push(line.trim());
    return result;
  }

  function button(id,label,x,y,w,h,fill,enabled=true,size=15) {
    const active=extra.pressed && extra.pressed.id===id && extra.pressed.until>now;
    box(x,y+(active?2:0),w,h,enabled?fill:'#ead2d4',{r:10,shadow:enabled&&!active?3:0});
    text(label,x+w/2,y+h/2+(active?2:0),size,'bold',enabled?ink:'#775766');
    if (enabled) targets.push({id,x,y,w,h});
  }

  ctx.fillStyle='#d38e881f';
  for (let x=10;x<360;x+=16) for (let y=18;y<554;y+=16) ctx.fillRect(x,y,2,2);
  text('☕ 午休俱乐部',18,19,14,'bold',colors.brown,'left');
  if (extra.soundLabel) button('audio',extra.soundLabel,181,0,85,36,colors.light);
  if (state.mode==='playing') button('pause','暂停',276,0,67,36,colors.light);
  text('摸鱼三十秒',180,67,35);

  const canChoose=state.mode!=='playing' && state.mode!=='paused';
  for (let index=0;index<state.stageCount;index++) {
    const column=index%state.chapterSize;
    const row=Math.floor(index/state.chapterSize);
    const mark=state.stars.has(index)?'★':index<state.cleared?'✓':'';
    button(`stage-${index}`,`${index+1}关${mark}`,18+column*66,105+row*45,60,37,
      index===state.level?colors.lilac:colors.light,canChoose&&index<=state.cleared,14);
  }

  const cabinet=200;
  const boardY=cabinet+127;
  box(13,cabinet,334,(boardY-cabinet)+181,'#e9a4ac',{r:20,shadow:5});
  const seconds=Math.ceil(state.remaining/1000);
  const stats=[['剩余时间',`${seconds} 秒`,seconds<=5?colors.rose:colors.yellow],['得分',state.score,colors.light],
    ['挑战星',`${state.stars.size}/${state.stageCount}`,colors.lilac]];
  stats.forEach(([label,value,color],i)=>{
    const x=23+i*107;
    box(x,cabinet+10,100,51,color,{r:9});
    text(label,x+50,cabinet+23,13);
    text(value,x+50,cabinet+44,20);
  });
  box(23,cabinet+66,314,7,'#a2526a',{r:3,stroke:null});
  ctx.fillStyle=colors.yellow;
  ctx.fillRect(23,cabinet+66,314*state.remaining/state.roundLength,7);
  text(state.status,180,cabinet+91,15);
  if(state.phase) text(state.phase,180,cabinet+112,14,'bold','#542d44');

  const guessing=state.memory && !state.memory.revealing;
  state.slots.forEach((slot,index)=>{
    const id=`door-${index}`;
    const x=23+(index%3)*107;
    const y=boardY+Math.floor(index/3)*84;
    const pressed=extra.pressed && extra.pressed.id===id && extra.pressed.until>now;
    const dy=pressed?2:0;
    const found=guessing&&state.memory.found.has(index);
    const good=found||slot.effect.startsWith('hit');
    const miss=slot.effect==='miss';
    const [fill,base]=good?(slot.effect.includes('bonus')?targetColors.gold:[colors.green,'#94c5a6'])
      :miss?[colors.rose,'#dc7792']:guessing?[colors.violet,'#44304f']:slot.target?
        (targetColors[slot.target.kind] || ['#ffecaf','#e9b96f']):index%3===1?['#efd3ef','#d2afd5']:[colors.pink,'#e3a8ac'];
    box(x,y+dy,100,76,base,{r:11});
    box(x,y+dy,100,72,fill,{r:11});
    if (slot.target) {
      text(slot.target.icon,x+50,y+dy+27,31);
      text(slot.target.name,x+50,y+dy+55,14);
    } else if (good||miss) {
      const t=slot.effect?Math.max(0,Math.min(1,1-(slot.expires-now)/230)):1;
      if(good&&t<1){ctx.beginPath();ctx.arc(x+50,y+dy+36,8+28*t,0,Math.PI*2);ctx.strokeStyle=`rgba(38,105,75,${.45*(1-t)})`;ctx.lineWidth=2;ctx.stroke();}
      text(found?'✓':slot.points,x+50+(miss?Math.sin(t*13)*5*(1-t):0),y+dy+36,22+(good?4*Math.sin(t*Math.PI):0));
    } else {
      ctx.fillStyle=guessing?'#c8a8dc':'#825369';
      for(let notch=0;notch<3;notch++)ctx.fillRect(x+12,y+dy+12+notch*5,19,2);
      box(x+83,y+dy+26,6,20,guessing?'#a07db5':'#f6ab98',{r:3,stroke:null});
      text(index+1,x+17,y+dy+58,14,'bold',guessing?'#f6e6ff':colors.brown);
    }
    if(state.mode==='playing') targets.push({id,x,y,w:100,h:76});
  });

  if (state.card) {
    ctx.fillStyle='#502d4c53';ctx.fillRect(23,boardY,314,160);
    const card=state.card;
    const body=lines(card.copy,16,268);
    const star=lines(card.challenge,14,268);
    const height=112+body.length*22+(star.length?star.length*17+8:0);
    const y=boardY+(160-height)/2;
    box(31,y,298,height,colors.light,{r:16,shadow:4});
    text(card.icon,180,y+21,25);
    text(card.title,180,y+53,state.mode==='ready'?22:24);
    body.forEach((line,i)=>text(line,180,y+78+i*22,16));
    star.forEach((line,i)=>text(line,180,y+78+body.length*22+i*17,14,'bold','#775017'));
    button('action',card.label,115,y+height-44,130,35,colors.yellow);
  }

  if (state.feedback) text(state.feedback,180,boardY+194,16,'bold',colors.brown);
  if (extra.sidebar && canChoose) button('sidebar',extra.sidebarLabel,104,boardY+202,152,36,colors.light);
  return targets;
}

module.exports = {drawScene};
