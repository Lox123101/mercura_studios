(() => {
  const architecture=document.body.classList.contains('architecture');
  const florist=document.body.classList.contains('florist');
  const type=florist?'flora':'torque';
  const inventory=architecture?window.SHOWCASE_DATA.projects:window.SHOWCASE_DATA.products[type];
  const grid=document.querySelector('#catalog-grid');
  const detail=document.querySelector('#detail-dialog');
  const cartDialog=document.querySelector('#cart-dialog');
  const saved=new Set(),cart=new Map();
  const storageKey='mercura-demo-'+type+'-'+(architecture?'architecture':'shop');
  try{
    const stored=JSON.parse(sessionStorage.getItem(storageKey)||'null');
    (stored?.saved||[]).forEach(id=>{if(inventory.some(p=>p.id===id))saved.add(id);});
    (stored?.cart||[]).forEach(line=>{
      const item=inventory.find(p=>p.id===line.id);
      if(!item||!Number.isInteger(line.quantity)||line.quantity<1||line.quantity>99)return;
      const size=florist&&item.category!=='stem'&&['S','M','L'].includes(line.size)?line.size:'standard';
      cart.set(item.id+':'+size,{item,size,quantity:line.quantity});
    });
  }catch{}
  function persist(){try{sessionStorage.setItem(storageKey,JSON.stringify({saved:[...saved],cart:[...cart.values()].map(line=>({id:line.item.id,size:line.size,quantity:line.quantity}))}));}catch{}}
  let category='all',query='',sort='featured',toastTimer;
  const money=n=>n.toLocaleString('ru-RU')+' ₽';
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const bottle=item=>`<div class="bottle-scene"><div class="bottle"><div class="bottle-label" style="--bottle:${item.bottle}">TORQUE®<strong>${item.label}</strong>PROFESSIONAL CAR CARE<br><small>${item.volume} / STUDIO FORMULA</small></div></div></div>`;
  const photo=(item,loading='lazy')=>item.image==='bottle'?bottle(item):`<img src="assets/${item.image}" alt="${escape(item.name)}" loading="${loading}">`;
  function toast(text){const el=document.querySelector('#toast');el.textContent=text;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,2800);}
  function render(){
    if(!grid)return;
    let items=inventory.filter(item=>(category==='all'||(category==='saved'?saved.has(item.id):item.category===category))&&(!query||(item.name+' '+item.desc).toLocaleLowerCase('ru').includes(query)));
    if(sort==='price-up')items=[...items].sort((a,b)=>a.price-b.price);
    if(sort==='price-down')items=[...items].sort((a,b)=>b.price-a.price);
    grid.innerHTML=items.length?items.map(item=>`<article class="product"><div class="product-art" data-open="${item.id}" role="button" tabindex="0" aria-label="Подробнее: ${escape(item.name)}">${photo(item)}${item.tag?`<span class="tag">${item.tag}</span>`:''}</div><button class="save" data-save="${item.id}" aria-pressed="${saved.has(item.id)}" aria-label="В избранное: ${escape(item.name)}">${saved.has(item.id)?'♥':'♡'}</button><div class="product-meta"><h3>${item.name}</h3></div><p class="product-description">${item.desc}</p><div class="product-bottom"><span class="product-price">${architecture?item.price.toLocaleString('ru-RU')+' м²':money(item.price)}${item.old?`<span class="old-price">${money(item.old)}</span>`:''}</span><button class="btn small ${architecture?'outline':''}" data-${architecture?'open':'add'}="${item.id}">${architecture?'О проекте':'В корзину'}</button></div></article>`).join(''):'<p class="no-results">Ничего не найдено. Попробуйте другую категорию или запрос.</p>';
  }
  function setCategory(value){category=value;document.querySelectorAll('[data-categories] button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===value)));render();}
  document.querySelectorAll('[data-categories]').forEach(group=>group.addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(b)setCategory(b.dataset.category);}));
  document.querySelectorAll('[data-set-category]').forEach(link=>link.addEventListener('click',()=>setCategory(link.dataset.setCategory)));
  document.querySelector('#catalog-search')?.addEventListener('input',e=>{query=e.target.value.trim().toLocaleLowerCase('ru');render();});
  document.querySelector('#catalog-sort')?.addEventListener('change',e=>{sort=e.target.value;render();});
  grid?.addEventListener('click',e=>{
    const save=e.target.closest('[data-save]');if(save){const id=save.dataset.save;saved.has(id)?saved.delete(id):saved.add(id);persist();render();(grid.querySelector(`[data-save="${id}"]`)||grid.querySelector('[data-save]')||document.querySelector('[data-category="saved"]'))?.focus({preventScroll:true});return;}
    const add=e.target.closest('[data-add]');if(add){addToCart(add.dataset.add,'M');return;}
    const open=e.target.closest('[data-open]');if(open)openDetail(open.dataset.open);
  });
  grid?.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-open]')){e.preventDefault();openDetail(e.target.dataset.open);}});
  document.querySelectorAll('[data-open-project]').forEach(button=>button.addEventListener('click',()=>openDetail(button.dataset.openProject)));
  document.querySelectorAll('[data-close-dialog]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
  [detail,cartDialog].forEach(dialog=>dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}}));
  const plan=`<div class="floorplan" aria-label="Схематичная планировка концепта"><svg viewBox="0 0 450 300" role="img" aria-label="План: гостиная, кухня, две спальни и терраса"><g fill="none" stroke="currentColor" stroke-width="4"><path d="M30 25H420V270H30Z M30 180H280V270 M280 25V270 M280 145H420 M155 25V105 M30 105H155 M155 180V270"/><path d="M30 280H420" stroke-dasharray="8 8" stroke-width="1"/></g><g fill="currentColor" font-family="Arial" font-size="11" text-anchor="middle"><text x="93" y="65">КУХНЯ</text><text x="190" y="145">ГОСТИНАЯ</text><text x="95" y="225">КАБИНЕТ</text><text x="215" y="225">ХОЛЛ</text><text x="350" y="85">СПАЛЬНЯ</text><text x="350" y="210">СПАЛЬНЯ</text><text x="225" y="298">ТЕРРАСА / СХЕМА КОНЦЕПТА</text></g></svg></div>`;
  function openDetail(id){
    const item=inventory.find(p=>p.id===id);if(!item)return;
    const content=document.querySelector('#detail-content');
    if(architecture){
      content.innerHTML=`<div class="detail-grid"><div><div class="detail-photo"><img id="project-main" src="assets/${item.image}" alt="${item.name}"></div><div class="thumb-row">${item.gallery.map((image,i)=>`<button data-gallery="${image}" aria-label="Фото ${i+1}: ${item.name}"><img src="assets/${image}" alt=""></button>`).join('')}</div>${item.category!=='landscape'?plan:''}</div><div class="detail-copy"><div class="kicker">${item.desc}</div><h2 id="detail-title">${item.name}</h2><p>${item.story}</p><div class="specs">${[['Площадь',item.price+' м²'],['Тип участка',item.location],['Сценарий',item.rooms],['Материалы',item.material],['Статус',item.year]].map(([n,v])=>`<div class="spec-row"><span>${n}</span><strong>${v}</strong></div>`).join('')}</div><p class="tiny" style="margin-top:20px">Визуальный концепт. Фотографии используются как иллюстрации, схема планировки условная.</p><button class="btn full" id="discuss-project">Обсудить похожий проект</button></div></div>`;
      content.querySelectorAll('[data-gallery]').forEach(button=>button.addEventListener('click',()=>document.querySelector('#project-main').src='assets/'+button.dataset.gallery));
      content.querySelector('#discuss-project').addEventListener('click',()=>{detail.close();document.querySelector('#contact-comment').value='Интересует направление: '+item.name;document.querySelector('#contact').scrollIntoView({behavior:motion()});});
    }else{
      let size='M';const isStem=florist&&item.category==='stem';
      content.innerHTML=`<div class="detail-grid"><div class="detail-photo">${photo(item,'eager')}</div><div class="detail-copy"><div class="kicker">${florist?'FLORA / сезонная коллекция':'TORQUE / car care'}</div><h2 id="detail-title">${item.name}</h2><p>${item.desc}</p><div class="detail-price" id="detail-price">${money(item.price)}</div>${florist&&!isStem?'<div class="option-label">ВЫБЕРИТЕ РАЗМЕР</div><div class="choice-row">'+['S','M','L'].map(s=>`<button data-size="${s}" aria-pressed="${s==='M'}">${s}</button>`).join('')+'</div>':''}<div class="specs">${[['Состав',item.composition],[florist?'Оттенок':'Серия',item.color],[florist?(isStem?'Длина стебля':'Базовый размер M'):'Объём',item.size]].map(([n,v])=>`<div class="spec-row"><span>${n}</span><strong>${v}</strong></div>`).join('')}</div><details><summary>${florist?'Как сохранить красоту':'Как применять'}</summary><p>${item.care}</p></details><button class="btn full" id="detail-add">Добавить в корзину</button><p id="detail-added-status" class="form-result" role="status"></p><p class="tiny" style="margin-top:14px">${florist?'Иллюстрация настроения коллекции. Точный состав демонстрационный.':'Демонстрационный продукт. Дизайн упаковки и состав вымышлены.'}</p></div></div>`;
      content.querySelectorAll('[data-size]').forEach(b=>b.addEventListener('click',()=>{size=b.dataset.size;content.querySelectorAll('[data-size]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.querySelector('#detail-price').textContent=money(priceFor(item,size));}));
      content.querySelector('#detail-add').addEventListener('click',()=>{addToCart(item.id,size);content.querySelector('#detail-added-status').textContent='Добавлено в корзину.';content.querySelector('#detail-add').textContent='Добавить ещё';});
    }
    detail.showModal();
  }
  function motion(){return matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth';}
  function priceFor(item,size){return Math.round(item.price*(florist&&item.category!=='stem'?{S:.75,M:1,L:1.45}[size]:1)/10)*10;}
  function addToCart(id,size){const item=inventory.find(i=>i.id===id);if(!item)return;const variant=florist&&item.category!=='stem'?size:'standard';const key=id+':'+variant;const existing=cart.get(key);cart.set(key,{item,size:variant,quantity:Math.min(99,(existing?.quantity||0)+1)});document.querySelector('#cart-status').textContent='';updateCartCount();toast(item.name+' — добавлено в корзину');}
  function updateCartCount(){const n=[...cart.values()].reduce((sum,line)=>sum+line.quantity,0);document.querySelectorAll('[data-cart-count]').forEach(el=>el.textContent=n);persist();}
  const cartLines=document.querySelector('#cart-lines'),delivery=document.querySelector('#delivery-select');
  function renderCart(){
    const lines=[...cart.entries()];
    cartLines.innerHTML=lines.length?lines.map(([key,line])=>`<div class="cart-line"><div class="cart-thumb">${photo(line.item)}</div><div><h3>${line.item.name}${line.size!=='standard'?' / '+line.size:''}</h3><span class="tiny">${money(priceFor(line.item,line.size==='standard'?'M':line.size))} за шт.</span><div class="quantity"><button data-quantity="${key}" data-delta="-1" aria-label="Уменьшить количество: ${line.item.name}">−</button><span>${line.quantity}</span><button data-quantity="${key}" data-delta="1" aria-label="Увеличить количество: ${line.item.name}">+</button><button class="cart-remove" data-remove="${key}" style="width:auto;border:0">Убрать</button></div></div><strong>${money(priceFor(line.item,line.size==='standard'?'M':line.size)*line.quantity)}</strong></div>`).join(''):'<p class="empty">Ваша корзина пока пуста.<br>Добавьте то, что вам нравится.</p>';
    document.querySelector('#cart-options').hidden=!lines.length;
    totalCart();updateCartCount();
  }
  function totalCart(){const sum=[...cart.values()].reduce((n,line)=>n+priceFor(line.item,line.size==='standard'?'M':line.size)*line.quantity,0);document.querySelector('#cart-total').textContent=money(sum+(sum?Number(delivery.value):0));}
  cartLines.addEventListener('click',e=>{
    const q=e.target.closest('[data-quantity]'),r=e.target.closest('[data-remove]');
    if(q){const key=q.dataset.quantity,delta=q.dataset.delta;const line=cart.get(key);line.quantity=Math.min(99,line.quantity+Number(delta));if(line.quantity<1)cart.delete(key);renderCart();(cartLines.querySelector(`[data-quantity="${key}"][data-delta="${delta}"]`)||cartLines.querySelector('[data-quantity]')||cartDialog.querySelector('[data-close-dialog]')).focus({preventScroll:true});}
    if(r){cart.delete(r.dataset.remove);renderCart();(cartLines.querySelector('[data-quantity]')||cartDialog.querySelector('[data-close-dialog]')).focus({preventScroll:true});}
  });
  delivery.addEventListener('change',totalCart);
  document.querySelectorAll('[data-open-cart]').forEach(button=>button.addEventListener('click',()=>{renderCart();cartDialog.showModal();}));
  const date=document.querySelector('#delivery-date');const now=new Date();date.min=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  document.querySelector('#checkout').addEventListener('click',()=>{
    if(!cart.size)return;
    if(!date.checkValidity()){date.reportValidity();return;}
    cart.clear();renderCart();document.querySelector('#cart-status').textContent='Демо-заказ оформлен. Оплата не списывалась, данные никуда не отправлены.';
    document.querySelector('#order-note').value='';date.value='';delivery.value='0';
  });
  document.querySelectorAll('[data-contact-form]').forEach(form=>form.addEventListener('submit',e=>{e.preventDefault();form.querySelector('.form-result').textContent='Форма проверена. Это демонстрация: заявка не отправлена.';}));
  document.querySelectorAll('[data-newsletter]').forEach(form=>form.addEventListener('submit',e=>{e.preventDefault();form.querySelector('.form-result').textContent='Готово! Демонстрация завершена: подписка не создавалась.';}));
  if(!architecture&&!florist){
    const prices=[3500,18000,32000,85000,14500,49000];
    const times=['2–3 часа','1–2 дня','2 дня','3–4 дня','1 день','2–3 дня'];
    const classes=document.querySelector('#car-class'),service=document.querySelector('#service-select');
    const extras=[...document.querySelectorAll('[data-extra]')];
    function calculate(){const amount=Math.round(prices[Number(service.value)]*Number(classes.value))+extras.filter(x=>x.checked).reduce((s,x)=>s+Number(x.dataset.extra),0);document.querySelector('#config-price').textContent=money(amount);document.querySelector('#config-time').textContent=times[Number(service.value)];return amount;}
    classes.addEventListener('change',calculate);service.addEventListener('change',calculate);extras.forEach(x=>x.addEventListener('change',calculate));
    document.querySelectorAll('[data-select-service]').forEach(button=>button.addEventListener('click',()=>{service.value=button.dataset.selectService;calculate();document.querySelector('#calculator').scrollIntoView({behavior:motion()});}));
    document.querySelector('#transfer-config').addEventListener('click',()=>{document.querySelector('#contact-program').selectedIndex=Number(service.value);document.querySelector('#contact-comment').value=[classes.selectedOptions[0].textContent,service.selectedOptions[0].textContent,...extras.filter(x=>x.checked).map(x=>x.dataset.name),'Ориентир: '+money(calculate())].join('. ')+'.';});
    calculate();
  }
  updateCartCount();render();
})();
