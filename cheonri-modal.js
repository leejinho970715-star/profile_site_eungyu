const cheonriDialog = document.createElement('dialog');
cheonriDialog.className = 'cheonri-modal';
cheonriDialog.setAttribute('aria-labelledby', 'cheonri-modal-title');
cheonriDialog.setAttribute('data-lenis-prevent', '');
cheonriDialog.innerHTML = `
  <header><h2 id="cheonri-modal-title"></h2>
    <div class="zoom-tools">
      <button type="button" data-fit>전체 보기</button>
      <button type="button" data-out aria-label="축소">−</button>
      <output aria-live="polite"></output>
      <button type="button" data-in aria-label="확대">＋</button>
      <button type="button" data-cheonri-close aria-label="시안 크게 보기 닫기">닫기 ×</button>
    </div>
  </header>
  <div class="viewer" tabindex="0" aria-label="시안 보기"><img alt="" draggable="false"></div>
  <p>확대한 뒤 드래그하거나 손가락으로 밀어 이동하세요. 한 번 누르면 닫힙니다.</p>
`;
document.body.append(cheonriDialog);

const findPreview = selector => cheonriDialog.querySelector(selector);
const viewer = findPreview('.viewer');
const previewImage = findPreview('img');
let previousOverflow, cheonriOpener, zoom = 1, drag, moved;
function resizePreview(next) {
  const w = viewer.clientWidth, h = viewer.clientHeight;
  if (!w || !h || !previewImage.naturalWidth) return;
  const ratio = previewImage.naturalWidth / previewImage.naturalHeight;
  const fit = Math.max(1, Math.min(w - 20, (h - 20) * ratio));
  const max = Math.max(1, Math.min(16, previewImage.naturalWidth / fit));
  const cx = (viewer.scrollLeft + w / 2) / viewer.scrollWidth;
  const cy = (viewer.scrollTop + h / 2) / viewer.scrollHeight;
  const fromFit = zoom === 1;
  zoom = Math.max(1, Math.min(max, next));
  previewImage.style.width = Math.round(fit * zoom) + 'px';
  viewer.classList.toggle('zoomed', zoom > 1);
  viewer.scrollLeft = fromFit ? 0 : cx * viewer.scrollWidth - w / 2;
  viewer.scrollTop = fromFit ? 0 : cy * viewer.scrollHeight - h / 2;
  findPreview('output').value = Number(zoom.toFixed(1)) + '×';
  findPreview('[data-out]').disabled = zoom === 1;
  findPreview('[data-in]').disabled = zoom >= max;
}
findPreview('[data-fit]').onclick = () => resizePreview(1);
findPreview('[data-out]').onclick = () => resizePreview(zoom / 2);
findPreview('[data-in]').onclick = () => resizePreview(zoom * 2);
previewImage.onload = () => resizePreview(1);
window.addEventListener('resize', () => { if (cheonriDialog.open) resizePreview(zoom); });
document.querySelectorAll('.cheonri-gallery a').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    cheonriOpener = link;
    previewImage.src = link.href;
    previewImage.alt = link.querySelector('img').alt;
    findPreview('h2').textContent = link.querySelector('h3').textContent;
    previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    cheonriDialog.showModal();
    resizePreview(1);
  });
});
viewer.onpointerdown = e => {
  moved = false;
  if (zoom === 1 || e.pointerType !== 'mouse' || e.button !== 0) return;
  drag = {x:e.clientX, y:e.clientY, left:viewer.scrollLeft, top:viewer.scrollTop};
  viewer.setPointerCapture(e.pointerId);
};
viewer.onpointermove = e => {
  if (!drag) return;
  const dx = drag.x - e.clientX, dy = drag.y - e.clientY;
  if (Math.hypot(dx,dy) > 4) moved = true;
  if (!moved) return;
  viewer.classList.add('dragging');
  viewer.scrollTo(drag.left + dx, drag.top + dy);
};
viewer.onlostpointercapture = () => {drag = null;viewer.classList.remove('dragging')};
cheonriDialog.addEventListener('click', e => {
  if (e.target.closest('.zoom-tools') && !e.target.closest('[data-cheonri-close]')) return;
  if (moved && viewer.contains(e.target)) return;
  cheonriDialog.close();
});
cheonriDialog.addEventListener('close', () => {
  document.documentElement.style.overflow = previousOverflow;
  cheonriOpener?.focus({preventScroll:true});
});
