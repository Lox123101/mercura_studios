/* Scroll-driven demonstration. The scene never submits a form or contacts Telegram. */
(()=>{
  const root=document.querySelector('.lead-journey');if(!root)return;
  const $=s=>root.querySelector(s),stage=$('.journey-stage'),phone=$('.journey-handset'),site=$('.journey-site'),screen=$('.journey-screen'),form=$('.journey-mini-form'),submit=$('.journey-submit'),flight=$('.journey-flight'),chat=$('.journey-telegram'),touch=$('.journey-touch-hand'),shadow=$('.journey-tap');
  const phases=[...root.querySelectorAll('.journey-phases>span')],fields=[...root.querySelectorAll('.journey-field>span')],values=['Александр','Сайт для моего бизнеса','@alexander'];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=n=>Math.max(0,Math.min(1,n)),ramp=(p,a,b)=>clamp((p-a)/(b-a)),ease=n=>n*n*(3-2*n);
  let frame=0,current=null,previousPhase=-1,previousState='';
  function render(){
    frame=0;
    const bounds=root.getBoundingClientRect();if(bounds.bottom<0||bounds.top>innerHeight)return;
    const target=reduced.matches?1:clamp((90-bounds.top)/(root.offsetHeight-innerHeight+90));
    if(current===null||reduced.matches)current=target;
    else current+= (target-current)*.18;
    if(Math.abs(target-current)<.00015)current=target;
    const p=current,entry=ease(ramp(p,0,.08)),browse=ease(ramp(p,.045,.18));
    const approach=ease(ramp(p,.20,.29)),retreat=ease(ramp(p,.34,.43)),press=ease(ramp(p,.29,.315))*(1-ease(ramp(p,.325,.35)));
    const sent=ease(ramp(p,.365,.42)),received=ease(ramp(p,.705,.765)),reply=ease(ramp(p,.87,.95));
    root.style.setProperty('--journey-progress',p);root.style.setProperty('--journey-tap',press);root.style.setProperty('--journey-sent',sent);root.style.setProperty('--journey-received',received);root.style.setProperty('--journey-reply',reply);
    root.style.setProperty('--journey-typing',ease(ramp(p,.78,.82))*(1-ease(ramp(p,.855,.88))));
    const compact=innerWidth<=680,chatFocus=ease(ramp(p,.56,.71));
    root.style.setProperty('--journey-chat-focus',chatFocus);
    root.style.setProperty('--journey-fold',ease(ramp(p,.41,.48)));
    const scroll=Math.max(0,site.offsetTop+form.offsetTop+form.offsetHeight-screen.clientHeight+20);
    site.style.transform=`translateY(${-scroll*browse-sent*10}px)`;
    phone.style.transform=`translateY(${(1-entry)*28+press*1.3}px) rotate(${(1-entry)*-2.3+press*.15}deg)`;
    fields.forEach((el,i)=>{const fill=ramp(p,.15+i*.035,.20+i*.035);const text=values[i].slice(0,Math.ceil(values[i].length*fill));if(el.textContent!==text)el.textContent=text||' ';});
    const submitText=$('.journey-submit>span'),buttonText=p>.335?'Отправляем…':'Отправить заявку';if(submitText.textContent!==buttonText)submitText.textContent=buttonText;
    const chatScale=Math.max(.35,Math.min(1,(stage.clientHeight-chat.offsetTop-42)/(chat.offsetHeight+5)));
    chat.style.transform=`translateY(${(1-entry)*20}px) scale(${chatScale})`;chat.style.opacity=compact?chatFocus:.55+entry*.45;
    const box=stage.getBoundingClientRect(),button=submit.getBoundingClientRect(),phoneBox=phone.getBoundingClientRect(),header=$('.journey-chat-head').getBoundingClientRect();
    const point={x:button.left+button.width*.68-box.left,y:button.top+button.height*.53-box.top};
    const handSize=touch.offsetWidth,contactX=handSize*.145,contactY=handSize*.17;
    touch.style.left=(point.x-contactX)+'px';touch.style.top=(point.y-contactY)+'px';
    const departure=(1-approach)+retreat;
    touch.style.transform=`translate(${departure*handSize*.24}px,${departure*handSize*.72}px) rotate(${(1-approach)*7-retreat*8}deg) scale(${1-press*.012})`;
    touch.style.opacity=ramp(p,.195,.215)*(1-ramp(p,.405,.43));
    shadow.style.left=(button.left+button.width*.68-phoneBox.left-shadow.offsetWidth/2)+'px';shadow.style.top=(button.top+button.height*.53-phoneBox.top-shadow.offsetHeight/2)+'px';
    const start={x:point.x,y:point.y},end={x:header.left+header.width*.60-box.left,y:header.bottom-box.top+34*chatScale};
    const c1={x:start.x+(end.x-start.x)*.35,y:start.y-35},c2={x:end.x-90,y:Math.max(35,start.y*.18)};
    const t=ease(ramp(p,.40,.705)),u=1-t;
    const x=u*u*u*start.x+3*u*u*t*c1.x+3*u*t*t*c2.x+t*t*t*end.x,y=u*u*u*start.y+3*u*u*t*c1.y+3*u*t*t*c2.y+t*t*t*end.y;
    const dx=3*u*u*(c1.x-start.x)+6*u*t*(c2.x-c1.x)+3*t*t*(end.x-c2.x),dy=3*u*u*(c1.y-start.y)+6*u*t*(c2.y-c1.y)+3*t*t*(end.y-c2.y);
    const angle=Math.atan2(dy,dx)*180/Math.PI+34,bank=Math.sin(t*Math.PI*2)*18;
    flight.style.left=x+'px';flight.style.top=y+'px';flight.style.opacity=ramp(p,.385,.405)*(1-ramp(p,.695,.72));
    flight.style.transform=`translate(-50%,-50%) perspective(700px) rotateZ(${angle}deg) rotateX(${bank}deg) scale(${.6+Math.sin(t*Math.PI)*.55})`;
    const state=p<.765?'sent':p<.87?'received':'answered';
    if(state!==previousState){previousState=state;root.dataset.journeyState=state;const heading=$('.journey-phone-success>b'),caption=$('.journey-phone-success>p'),tag=$('.journey-success-tag');
      if(state==='sent'){heading.innerHTML='Заявка<br>отправлена.';caption.innerHTML='Александр, всё готово.<br>Ваше сообщение уже в пути.';tag.textContent='Доставляем в Telegram';$('.journey-check').textContent='↗';}
      if(state==='received'){heading.innerHTML='Уже<br>у Семена.';caption.innerHTML='Заявка получена.<br>Скоро начнём обсуждение.';tag.textContent='Доставлено в Telegram';$('.journey-check').textContent='✓';}
      if(state==='answered'){heading.innerHTML='Вы<br>на связи.';caption.innerHTML='Семен ответил в Telegram.<br>Обсудим ваш будущий сайт?';tag.textContent='Можно начинать диалог';$('.journey-check').textContent='✓';}
    }
    const phase=p<.34?0:p<.705?1:p<.87?2:3;
    if(phase!==previousPhase){previousPhase=phase;phases.forEach((el,i)=>{el.classList.toggle('is-current',i===phase);el.classList.toggle('is-done',i<phase);if(i===phase)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');});}
    if(current!==target)frame=requestAnimationFrame(render);
  }
  function update(){if(!frame)frame=requestAnimationFrame(render);}
  addEventListener('scroll',update,{passive:true});addEventListener('resize',update,{passive:true});reduced.addEventListener('change',()=>{current=null;update();});
  new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){current=null;update();}},{rootMargin:'100px'}).observe(root);
  new ResizeObserver(update).observe(stage);document.fonts?.ready.then(update);update();
})();
