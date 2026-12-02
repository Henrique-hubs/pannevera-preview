const grid = document.querySelector('#flyers');
const isPreview = document.body.dataset.source === 'static';
const viewer = document.querySelector('#viewer');
const viewerImage = document.querySelector('#viewer-image');
const viewerTitle = document.querySelector('#viewer-title');
const viewerDate = document.querySelector('#viewer-date');
const viewerOpen = document.querySelector('#viewer-open');
if (isPreview) document.querySelector('.admin-link')?.remove();

function displayDate(date){const [year,month,day]=date.split('-');return `${day}/${month}/${year}`}
function emptyState(title,description){const wrap=document.createElement('div');wrap.className='empty-flyers';const icon=document.createElement('span');icon.className='empty-icon';icon.setAttribute('aria-hidden','true');const info=document.createElement('div');const heading=document.createElement('strong');heading.textContent=title;const copy=document.createElement('p');copy.textContent=description;info.append(heading,copy);wrap.append(icon,info);return wrap}
function openImage(item,url){viewerTitle.textContent=item.title;viewerDate.textContent=`Válido de ${displayDate(item.start)} a ${displayDate(item.end)}`;viewerImage.src=url;viewerImage.alt=`Encarte ${item.title}`;viewerOpen.href=url;if(typeof viewer.showModal==='function')viewer.showModal();else window.open(url,'_blank','noopener,noreferrer')}
function makeCard(item){
  if(!item||typeof item.title!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(item.start)||!/^\d{4}-\d{2}-\d{2}$/.test(item.end)||!['image','pdf'].includes(item.kind)||typeof item.url!=='string')return null;
  let url;try{url=new URL(item.url,location.href);if(url.origin!==location.origin||!['http:','https:'].includes(url.protocol))return null}catch{return null}
  const card=document.createElement('article');card.className='flyer-card';const cover=document.createElement(item.kind==='pdf'?'a':'button');cover.className='flyer-cover';
  if(item.kind==='pdf'){cover.href=url.href;cover.target='_blank';cover.rel='noopener noreferrer';cover.setAttribute('aria-label',`Abrir ${item.title} em PDF`);const icon=document.createElement('span');icon.className='pdf-symbol';icon.textContent='PDF';cover.append(icon)}
  else{cover.type='button';cover.setAttribute('aria-label',`Abrir ${item.title}`);const image=document.createElement('img');image.src=url.href;image.alt='';image.loading='lazy';cover.append(image);cover.addEventListener('click',()=>openImage(item,url.href))}
  const content=document.createElement('div');content.className='flyer-content';const title=document.createElement('h3');title.textContent=item.title;const date=document.createElement('div');date.className='flyer-date';date.textContent=`Válido de ${displayDate(item.start)} a ${displayDate(item.end)}`;
  const action=document.createElement(item.kind==='pdf'?'a':'button');action.className='flyer-open';action.textContent=item.kind==='pdf'?'Abrir encarte em PDF':'Ver encarte';if(item.kind==='pdf'){action.href=url.href;action.target='_blank';action.rel='noopener noreferrer';action.style.display='block';action.style.textAlign='center'}else{action.type='button';action.addEventListener('click',()=>openImage(item,url.href))}content.append(title,date,action);card.append(cover,content);return card;
}
document.querySelector('#close-viewer').addEventListener('click',()=>viewer.close());
viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close()});
fetch(isPreview?'./flyers.json':'/api/flyers').then(response=>{if(!response.ok)throw Error();return response.json()}).then(data=>{grid.replaceChildren();const entries=Array.isArray(data)?data.map(makeCard).filter(Boolean):[];if(entries.length)grid.append(...entries);else grid.append(emptyState('Os próximos encartes estão chegando','Assim que estiverem disponíveis, você poderá conferi-los aqui.'))}).catch(()=>{grid.replaceChildren(emptyState('Não foi possível carregar os encartes','Tente novamente em alguns instantes.'))});
