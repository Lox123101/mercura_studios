(() => {
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion=reduce?'instant':'smooth';
  const nav=document.querySelector('#main-navigation'),menu=document.querySelector('.menu-toggle');
  function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}
  menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus();}});
  matchMedia('(min-width:681px)').addEventListener('change',e=>{if(e.matches)closeMenu();});
  document.addEventListener('click',e=>{if(!e.target.closest('header')&&menu.getAttribute('aria-expanded')==='true')closeMenu();});
  if(!document.querySelector('.hero-caption')){
    const caption=document.createElement('div');caption.className='hero-caption';caption.innerHTML='<span>Дизайн · код · запуск</span><span>Один разработчик. Прямой контакт.</span>';document.querySelector('.hero').append(caption);
  }
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(!entry.isIntersecting)return;nav.querySelectorAll('a').forEach(link=>{const active=link.hash==='#'+entry.target.id;if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});});},{rootMargin:'-20% 0px -55% 0px',threshold:0});
    ['works','about','services','process','faq'].forEach(id=>observer.observe(document.getElementById(id)));
  }
  document.querySelectorAll('[data-case-filter]').forEach(button=>button.addEventListener('click',()=>{
    document.querySelectorAll('[data-case-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    document.querySelectorAll('[data-case-category]').forEach(card=>card.hidden=button.dataset.caseFilter!=='all'&&card.dataset.caseCategory!==button.dataset.caseFilter);
  }));
  document.querySelectorAll('[data-select-type]').forEach(b=>b.addEventListener('click',()=>{const value=b.dataset.selectType;document.querySelector('#fType').value=value;document.querySelector('#fType').dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('#contact').scrollIntoView({behavior:motion});document.querySelector('#fName').focus({preventScroll:true});}));

})();

