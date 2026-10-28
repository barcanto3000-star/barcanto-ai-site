// Small source-owned integration layer: do not edit the existing compiled
// Playground bundle or its games. A normal link bypasses the SPA game router.
function attachCoastalTown() {
  const cards=document.querySelector('.pg-cards');
  if(!cards||cards.querySelector('[data-coastal-town]'))return;
  const link=document.createElement('a');link.className='pg-card accent-blue coastal-town-card';link.href='/playground/coastal-town/';link.dataset.coastalTown='';
  const visual=document.createElement('div');visual.className='pg-card-visual';visual.setAttribute('aria-hidden','true');
  const image=document.createElement('img');image.src='/playground/coastal-town/harbor.png';image.alt='';image.loading='lazy';image.style.cssText='width:100%;height:100%;object-fit:cover';visual.append(image);
  const body=document.createElement('div');body.className='pg-card-body';
  const meta=document.createElement('div');meta.className='pg-card-meta';
  const kind=document.createElement('span');kind.textContent='COASTAL WORLD / EXPLORATION';
  const badge=document.createElement('span');badge.className='pg-badge';badge.textContent='Studio streamed';meta.append(kind,badge);
  const title=document.createElement('h2');title.textContent='Coastal Town Beta';
  const text=document.createElement('p');text.textContent='Wander the harbor and fish at your own pace. One visitor seat, a temporary visit collection, and no account or payment required. Visits depend on Studio availability and an open seat.';
  const cta=document.createElement('span');cta.className='pg-card-cta';cta.textContent='Explore Coastal Town ↗';body.append(meta,title,text,cta);link.append(visual,body);cards.append(link);
  const footer=document.querySelector('.pg-footer p');
  if(footer)footer.textContent='Built for fun. Most experiences run entirely in your browser. Coastal Town is streamed from the Studio with one visitor seat and a temporary visit collection. No account or payment required; Studio availability applies.';
}
const app=document.querySelector('#app');if(app)new MutationObserver(attachCoastalTown).observe(app,{childList:true,subtree:true});attachCoastalTown();
