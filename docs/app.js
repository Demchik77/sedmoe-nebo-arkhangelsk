const $ = selector => document.querySelector(selector);
const groups = ['Все','SPA-программы','Массаж','Косметология','Волосы','Ногти','Брови и ресницы','Макияж','Депиляция','Уход за телом'];
const spaOrder = ['Программы в хаммаме','Ритуалы красоты в хаммаме','SPA-девичники','SPA-свидания','SPA для мужчин','SPA для лица'];
const catalog = [...menu].sort((a,b)=>groups.indexOf(a.group)-groups.indexOf(b.group) || (a.group==='SPA-программы'?spaOrder.indexOf(a.section)-spaOrder.indexOf(b.section):0));
let active = 'Все';
const search = $('#search');
const dialog = $('dialog');
function element(tag,content){const el=document.createElement(tag);el.textContent=content;return el;}
function book(item){
  $('#selection').textContent=item?[item.name,item.duration,item.price].filter(Boolean).join(' · '):'';
  $('#wa').href='https://wa.me/79212433077'+(item?'?text='+encodeURIComponent('Здравствуйте! Хочу записаться на '+item.name+'. Подскажите стоимость и свободное время.'):'');
  dialog.showModal();
}
document.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>book());
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()};
const normalize=value=>value.toLowerCase().replaceAll('ё','е').replaceAll('спа','spa');
function select(group){active=group;search.value='';render();}
for(const group of groups){
  const b=element('button',group);b.onclick=()=>select(group);$('.filters').append(b);
}
document.querySelectorAll('[data-group]').forEach(a=>a.onclick=()=>select(a.dataset.group));
$('#all').onclick=()=>select('Все');
function row(item){
  const div=element('div','');div.className='row';
  const info=element('div',item.name);
  if(item.duration||item.note)info.append(element('small',[item.duration,item.note].filter(Boolean).join(' · ')));
  const link=element('a','Источник цены');link.href=item.source;link.className='source';link.title=item.source.includes('yandex.')?'Прайс салона на Яндекс Картах':'Карточка салона в справочнике';
  if(item.price==='По запросу')link.textContent='Источник';
  info.append(link);
  const action=element('button','Записаться');action.setAttribute('aria-label','Записаться · '+item.name);action.onclick=()=>book(item);
  div.append(info,element('b',item.price),action);return div;
}
function render(){
  for(const b of $('.filters').children)b.setAttribute('aria-pressed',String(b.textContent===active));
  const terms=normalize(search.value.trim()).split(/\s+/).filter(Boolean);
  const sections=new Map();let total=0;
  for(const item of catalog){
    if(active!=='Все'&&active!==item.group)continue;
    const haystack=normalize([item.group,item.section,item.name,item.duration,item.note].join(' '));
    if(!terms.every(term=>haystack.includes(term)))continue;
    const section=(item.section==='Дополнительно'||item.section.includes('BeautyWin'))?item.group+' · '+item.section:item.section;
    if(!sections.has(section))sections.set(section,[]);
    sections.get(section).push(item);total++;
  }
  $('.summary').textContent=total?'Позиций в каталоге · '+total:'По этому запросу ничего не найдено. Попробуйте другое название.';
  $('.results').replaceChildren();
  for(const [section,items] of sections){
    const details=document.createElement('details');details.open=Boolean(terms.length)||sections.size===1||section==='Программы в хаммаме';
    const summary=element('summary',section+' ');summary.append(element('span','('+items.length+')'));details.append(summary,...items.map(row));$('.results').append(details);
  }
}
search.oninput=render;render();

const scrollMotion = window.matchMedia('(prefers-reduced-motion: no-preference)');
if (scrollMotion.matches && 'IntersectionObserver' in window && 'animate' in Element.prototype) {
  const revealTargets = [
    '.featured > .overline', '.featured > h2', '.orbits > a', '.featured > .pill',
    '.ritual-grid > div', '.directory .intro', '.directory .search',
    '.directory .filters', '.directory .summary', '.results details > summary',
    '.visit .overline', '.visit h2', '.visit .links', '.collage > img', '.footer-brand'
  ].join(', ');
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(({target}, index) => {
      observer.unobserve(target);
      if (!scrollMotion.matches || target.contains(document.activeElement)) return;
      target.animate([
        {opacity: .12, translate: '0 30px', scale: '.98'},
        {opacity: 1, translate: '0 0', scale: '1'}
      ], {duration: 650, delay: Math.min(index * 75, 225), easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'backwards'});
    });
  }, {threshold: 0.08});

  document.querySelectorAll(revealTargets).forEach(target => observer.observe(target));
}
