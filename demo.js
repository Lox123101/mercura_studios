document.querySelectorAll('[data-filter-group]').forEach(group=>{
  group.addEventListener('click',event=>{
    const button=event.target.closest('[data-filter]');if(!button)return;
    group.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    group.parentElement.querySelectorAll('[data-category]').forEach(card=>card.hidden=button.dataset.filter!=='all'&&card.dataset.category!==button.dataset.filter);
  });
});
document.querySelectorAll('[data-demo-form]').forEach(form=>form.addEventListener('submit',event=>{
  event.preventDefault();
  form.querySelector('.form-result').textContent='Готово! Форма проверена. Это демо: заявка не отправлена, данные остаются в этой вкладке.';
}));
if(document.body.classList.contains('detailing')){
  let selected=1;
  const prices=[6000,18000,32000],times=['Ориентировочно 3–4 часа','Ориентировочно 1 день','Ориентировочно 2 дня'];
  const carClass=document.querySelector('#car-class');
  function calculate(){
    const amount=Math.round(prices[selected]*Number(carClass.value));
    document.querySelector('#calculated-price').textContent=amount.toLocaleString('ru-RU')+' ₽';
    document.querySelector('#calculated-time').textContent=times[selected];
    document.querySelectorAll('#package-tabs button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.package)===selected)));
    document.querySelectorAll('.service-choice').forEach((card,i)=>card.classList.toggle('selected',i===selected));
    document.querySelector('#demo-service').selectedIndex=selected;
  }
  document.querySelectorAll('[data-package]').forEach(button=>button.addEventListener('click',()=>{
    selected=Number(button.dataset.package);calculate();
    if(button.closest('.service-choice'))document.querySelector('#calculator').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  }));
  carClass.addEventListener('change',calculate);calculate();
}
if(document.body.classList.contains('florist')){
  const products=[...document.querySelectorAll('[data-add]')].map(b=>({name:b.dataset.name,price:Number(b.dataset.price),quantity:0}));
  const dialog=document.querySelector('#cart-dialog'),items=document.querySelector('#cart-items'),options=document.querySelector('#cart-options'),status=document.querySelector('#cart-status');
  let toastTimer;
  function render(){
    items.replaceChildren();
    let count=0,total=0;
    products.forEach((product,i)=>{
      count+=product.quantity;total+=product.price*product.quantity;if(!product.quantity)return;
      const row=document.createElement('div');row.className='cart-row';
      const title=document.createElement('div');title.textContent=product.name;
      const price=document.createElement('div');price.className='small';price.textContent=product.price.toLocaleString('ru-RU')+' ₽ / букет';title.append(price);
      const quantity=document.createElement('div');quantity.className='quantity';
      const less=document.createElement('button');less.textContent='−';less.setAttribute('aria-label','Уменьшить количество: '+product.name);
      const value=document.createElement('span');value.textContent=product.quantity;
      const more=document.createElement('button');more.textContent='+';more.setAttribute('aria-label','Увеличить количество: '+product.name);
      less.addEventListener('click',()=>{product.quantity=Math.max(0,product.quantity-1);render();});
      more.addEventListener('click',()=>{product.quantity++;render();});
      quantity.append(less,value,more);row.append(title,quantity);items.append(row);
    });
    document.querySelector('#cart-count').textContent=count;
    document.querySelector('#cart-total').textContent=total.toLocaleString('ru-RU')+' ₽';
    options.hidden=count===0;
    if(!count){const empty=document.createElement('p');empty.className='empty';empty.textContent='Здесь пока нет цветов. Выберите букет в каталоге.';items.append(empty);}
  }
  document.querySelectorAll('[data-add]').forEach(button=>button.addEventListener('click',()=>{
    products[Number(button.dataset.add)].quantity++;status.textContent='';render();
    const toast=document.querySelector('#shop-status');toast.textContent=button.dataset.name+' — в корзине';toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,2400);
  }));
  document.querySelector('#open-cart').addEventListener('click',()=>{render();dialog.showModal();});
  document.querySelector('[data-close-cart]').addEventListener('click',()=>dialog.close());
  document.querySelector('#checkout').addEventListener('click',()=>{
    products.forEach(p=>p.quantity=0);render();
    status.textContent='Демо-заказ оформлен. Оплата не списывалась, данные никуда не отправлены.';
  });
  render();
}
