(() => {
const previewPointer=matchMedia('(hover:hover) and (pointer:fine)');
// Resolved OG artwork is declared in HTML; no cross-origin metadata requests at hover time.
const sitePreview=document.querySelector('.site-preview');
const sitePreviewImage=sitePreview.querySelector('img');
let activeSite=null;
let sitePointer=null;
function hideSitePreview(){activeSite=null;sitePointer=null;sitePreview.classList.remove('is-visible');}
function positionSitePreview(x,y){
  const {width,height}=sitePreview.getBoundingClientRect();
  const left=x+24+width<=innerWidth-16 ? x+24 : x-width-24;
  sitePreview.style.left=Math.max(16,Math.min(left,innerWidth-width-16))+'px';
  sitePreview.style.top=Math.max(16,Math.min(y-height/2,innerHeight-height-16))+'px';
}
sitePreviewImage.addEventListener('load',()=>{if(activeSite)sitePreview.classList.add('is-visible')});
sitePreviewImage.addEventListener('error',()=>{
  // Avoid showing a broken image or retaining the previous project's artwork.
  sitePreview.classList.remove('is-visible');
});
document.querySelectorAll('a[data-og-image]').forEach(link=>{
  const preload=new Image();
  preload.src=link.dataset.ogImage;
  function show(x,y){
    if(!previewPointer.matches)return;
    sitePointer={x,y};
    const changed=activeSite!==link;
    activeSite=link;
    if(changed)sitePreview.classList.remove('is-visible');
    sitePreview.querySelector('span').textContent=(link.dataset.previewTitle || link.querySelector('strong')?.textContent || link.textContent.trim())+' · '+link.dataset.previewKind;
    if(sitePreviewImage.getAttribute('src')!==link.dataset.ogImage)sitePreviewImage.src=link.dataset.ogImage;
    positionSitePreview(x,y);
    if(sitePreviewImage.complete && sitePreviewImage.naturalWidth)sitePreview.classList.add('is-visible');
  }
  link.addEventListener('pointerenter',event=>show(event.clientX,event.clientY));
  link.addEventListener('pointermove',event=>show(event.clientX,event.clientY));
  link.addEventListener('pointerleave',hideSitePreview);
  link.addEventListener('focus',()=>{const rect=link.getBoundingClientRect();show(rect.right,rect.top+rect.height/2)});
  link.addEventListener('blur',hideSitePreview);
  link.addEventListener('click',hideSitePreview);
});
addEventListener('scroll',()=>{
  if(!activeSite || !sitePointer)return;
  const rect=activeSite.getBoundingClientRect();
  const {x,y}=sitePointer;
  if(x<rect.left || x>rect.right || y<rect.top || y>rect.bottom)hideSitePreview();
  else positionSitePreview(x,y);
},{passive:true});
addEventListener('resize',hideSitePreview);
document.addEventListener('keydown',event=>{if(event.key==='Escape')hideSitePreview()});

})();
