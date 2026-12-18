const $ = s => document.querySelector(s);
const norm = s => s.trim().toLocaleLowerCase('tr-TR').replace(/ı/g,'i');
const covers = {'Avrupa Yakası':'avrupa-yakasi','İkinci Bahar':'ikinci-bahar','Vizontele':'vizontele','Asmalı Konak':'asmali-konak','Ekmek Teknesi':'ekmek-teknesi','Babam ve Oğlum':'babam-ve-oglum','Çiçek Taksi':'cicek-taksi','Hababam Sınıfı Merhaba':'hababam'};
function el(tag,cls,txt){const e=document.createElement(tag);e.className=cls||'';if(txt!==undefined)e.textContent=txt;return e;}
function card(k,i){const a=el('article','film');const cover=el('div','cover tone'+i%4);const img=el('img');const fallback='/static/covers/'+(covers[k.baslik]||'default')+'.svg';img.alt=k.baslik+' afişi';img.src=k.image_path?'/static/'+k.image_path:fallback;if(k.image_path)img.addEventListener('error',()=>{img.src=fallback;},{once:true});cover.append(img,el('span','number',String(i+1).padStart(2,'0')));const b=el('div','film-body');b.append(el('small','',k.bilgi),el('h2','',k.baslik),el('p','',k.aciklama));const btn=el('button','read','Dosyayı aç ↗');btn.addEventListener('click',()=>{const body=$('#detail-body');body.replaceChildren(el('small','',k.bilgi),el('h2','',k.baslik),el('p','',k.aciklama));$('#detail').showModal();});b.append(btn);a.append(cover,b);return a;}
$('#close-detail').addEventListener('click',()=>$('#detail').close());
async function initPage(){
const arama=$('#arama');
if(arama){let records=[];function show(){const result=records.filter(k=>norm(k.baslik).includes(norm(arama.value)));$('#kartlar').replaceChildren(...result.map(card));$('#sayac').textContent=result.length+' içerik bulundu';$('#bos').hidden=!!result.length;}arama.addEventListener('input',show);$('#temizle').addEventListener('click',()=>{arama.value='';show();arama.focus();});await fetch('/api/icerikler').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{records=d;show()}).catch(()=>$('#sayac').textContent='Arşiv yüklenemedi.');}
if($('#home-cards'))await fetch('/api/icerikler').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{if(d.length)$('#feature').append(card(d[0],0));$('#home-cards').append(...d.slice(1).map(card));const years=[...new Set(d.map(k=>k.bilgi.match(/\b(?:19|20)\d{2}\b/)?.[0]).filter(Boolean))].sort();years.forEach(y=>{const a=el('span','year',y);$('#years').append(a);});}).catch(()=>$('#home-status').textContent='Arşiv yüklenemedi.');
const form=$('#ekle-form');if(form)form.addEventListener('submit',async e=>{e.preventDefault();const btn=form.querySelector('button');btn.disabled=true;try{const r=await fetch('/api/icerikler',{method:'POST',body:new FormData(form)});const d=await r.json();if(!r.ok)throw Error(d.hata);form.reset();$('#mesaj').textContent='Arşive kaydedildi!';}catch(e){$('#mesaj').textContent=e.message;}finally{btn.disabled=false;}});

}
const routes=['/','/icerikler','/ekle','/hakkinda'];
let current=routes.indexOf(location.pathname), turning=false;
function controls(){
 for(const [a,i] of [[$('#prev-page'),current-1],[$('#next-page'),current+1]]){
  if(routes[i]){a.href=routes[i];a.removeAttribute('aria-disabled');}else{a.removeAttribute('href');a.setAttribute('aria-disabled','true');}
 }
 $('#page-number').textContent=['Kapak','02–03','04–05','Arka kapak'][current]||'';
 document.querySelectorAll('nav a').forEach(a=>{if(new URL(a.href).pathname===routes[current])a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
}
function snapshot(book){const c=book.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));c.inert=true;c.classList.add('paper-copy');return c;}
function face(copy,width,height,side,cover){const f=el('div','flip-face');const inner=copy.cloneNode(true);if(cover || current===0 || copy.classList.contains('closed-copy') || $('.flip-layer')?.classList.contains('cover-transition'))inner.classList.remove('full-snapshot','closed-copy');inner.style.width=(cover?width/2:width)+'px';inner.style.height=height+'px';inner.style.margin='0';inner.style.transform=side==='right'&&!cover?'translateX(-50%)':'none';f.append(inner);return f;}
async function turn(url,push=true){
 const target=routes.indexOf(url);if(turning||target<0||target===current)return;turning=true;
 const wrap=$('.book-wrap'),old=$('#book'),from=current;
 try{
  const response=await fetch(url);if(!response.ok)throw Error('Sayfa yüklenemedi');
  const doc=new DOMParser().parseFromString(await response.text(),'text/html');const incoming=doc.querySelector('#book');if(!incoming)throw Error('Sayfa bulunamadı');
  const mobile=matchMedia('(max-width:650px), (prefers-reduced-motion: reduce)').matches;
  if(!mobile && from===0){
   const shift=old.getBoundingClientRect().width/2;
   await old.animate([{transform:'translateX(0)'},{transform:`translateX(${shift}px)`}],{duration:380,easing:'cubic-bezier(.25,.7,.25,1)',fill:'forwards'}).finished;
  }
  const oldCopy=snapshot(old),oldHeight=old.offsetHeight;
  wrap.style.minHeight=oldHeight+'px';
  const layer=el('div','flip-layer');layer.setAttribute('aria-hidden','true');
  if(!mobile){wrap.append(layer);layer.append(oldCopy);oldCopy.classList.add('full-snapshot');if(from===0){oldCopy.classList.add('closed-copy');oldCopy.style.height=oldHeight+'px';oldCopy.style.setProperty('--cover-height',oldHeight+'px');}}
  if(!mobile && from===0) incoming.classList.add('opening-cover');
  if(!mobile && target===0) incoming.classList.add('closing-cover','cover-at-spine');
  old.replaceWith(incoming);document.body.className=doc.body.className;document.title=doc.title;current=target;controls();
  await initPage();
  if(!mobile){
   const closing=from===1&&target===0;
   const coverHeight=incoming.offsetHeight;
   const width=layer.getBoundingClientRect().width,height=Math.max(oldHeight,coverHeight);wrap.style.minHeight=height+'px';
   const newCopy=snapshot(incoming);const backwards=target<from;
   const sheet=el('div','flip-paper'+(backwards?' back':'') );
   const front=face(oldCopy,width,height,backwards?'left':'right',from===0);const rear=face(newCopy,width,height,backwards?'right':'left',target===0);rear.classList.add('rear');sheet.append(front,rear);
   layer.replaceChildren();
   // Cover transitions have a different geometry from ordinary spreads.
   if(from===0 || target===0){
    layer.classList.add('cover-transition');
    if(from===0){
     // The left archive page exists only on the back of the turning cover.
     incoming.classList.add('opening-cover');
     // The cover is shorter than the archive: keep its real height.
     front.style.height=oldHeight+'px';
     front.firstElementChild.style.height=oldHeight+'px';
     front.style.bottom='auto';
     // Match the live spread's paper and spacing on the reverse face.
     const liveStyle=getComputedStyle(incoming);
     const reverse=rear.firstElementChild;
     reverse.style.background=liveStyle.background;
     reverse.style.padding=liveStyle.padding;
     reverse.style.height=coverHeight+'px';
     rear.style.height=coverHeight+'px';
     rear.style.bottom='auto';
    }else{
     // Keep the old right page underneath the closing leaf, not the new cover.
     incoming.classList.add('closing-cover');
     const right=face(oldCopy,width,height,'right',false);
     right.classList.add('stationary','right');layer.append(right);
     if(closing){
      rear.style.height=coverHeight+'px';
      rear.firstElementChild.style.height=coverHeight+'px';
      rear.style.bottom='auto';
      right.style.height=oldHeight+'px';
      // Fade the exposed archive only as the cover settles.
      right.animate([{opacity:1,offset:0},{opacity:1,offset:.72},{opacity:0,offset:1}],{duration:950,fill:'forwards'});
     }
    }
   }
   // Under the turning leaf, retain the stationary half of the old spread.
   if(from!==0&&target!==0){const stationary=face(oldCopy,width,height,backwards?'right':'left',false);stationary.classList.add('stationary',backwards?'right':'left');layer.append(stationary);}
   layer.append(sheet);sheet.style.height=height+'px';
   await sheet.animate([{transform:'rotateY(0deg)'},{transform:`rotateY(${backwards?180:-180}deg)`}],{duration:950,easing:'cubic-bezier(.45,.05,.25,1)',fill:'forwards'}).finished;
   if(closing){
    // Reveal the identical live cover before discarding its animated copy.
    incoming.classList.remove('closing-cover');
    await new Promise(resolve=>requestAnimationFrame(resolve));
    layer.remove();
    const shift=incoming.getBoundingClientRect().width/2;
    await incoming.animate([{transform:'translateX(0)'},{transform:`translateX(${-shift}px)`}],{duration:380,easing:'cubic-bezier(.25,.7,.25,1)',fill:'forwards'}).finished.then(animation=>{incoming.classList.remove('cover-at-spine');animation.cancel();});
    const startHeight=wrap.getBoundingClientRect().height;
    wrap.style.minHeight='';
    const endHeight=wrap.getBoundingClientRect().height;
    if(startHeight>endHeight+1){
     wrap.style.minHeight=startHeight+'px';
     await wrap.animate([{minHeight:startHeight+'px'},{minHeight:endHeight+'px'}],{duration:280,easing:'ease-out',fill:'forwards'}).finished.then(a=>a.cancel());
     wrap.style.minHeight='';
    }
   }else{
    incoming.classList.remove('opening-cover','closing-cover');
    layer.remove();
    if(target===0){const shift=incoming.getBoundingClientRect().width/2;await incoming.animate([{transform:'translateX(0)'},{transform:`translateX(${-shift}px)`}],{duration:380,easing:'ease-in-out',fill:'forwards'}).finished.then(animation=>{incoming.classList.remove('cover-at-spine');animation.cancel();});}
   }
  }
  if(push)history.pushState({},'',url);
  incoming.setAttribute('tabindex','-1');incoming.focus({preventScroll:true});
 }catch(e){location.href=url;}finally{$('#book')?.classList.remove('opening-cover','closing-cover');wrap.querySelector('.flip-layer')?.remove();$('#book')?.classList.remove('cover-at-spine');wrap.style.minHeight='';turning=false;}
}
controls();initPage();
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;const u=new URL(a.href);if(u.origin===location.origin&&routes.includes(u.pathname)&&u.pathname!==routes[current]){e.preventDefault();turn(u.pathname);}});
window.addEventListener('popstate',()=>{if(turning){location.reload();return;}turn(location.pathname,false);});
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,button,dialog,[contenteditable]')||$('#detail').open)return;const i=current+(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0);if(i!==current&&routes[i]){e.preventDefault();turn(routes[i]);}});
