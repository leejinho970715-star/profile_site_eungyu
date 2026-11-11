const cheonriDialog = document.createElement('dialog');
cheonriDialog.className = 'cheonri-modal';
cheonriDialog.setAttribute('aria-labelledby', 'cheonri-modal-title');
cheonriDialog.setAttribute('data-lenis-prevent', '');
cheonriDialog.innerHTML = `
  <header><h2 id="cheonri-modal-title"></h2><button type="button" aria-label="시안 크게 보기 닫기">닫기 ×</button></header>
  <img alt="">
  <p>아무 곳이나 클릭하거나 Escape 키를 누르면 닫힙니다.</p>
`;
document.body.append(cheonriDialog);

let previousOverflow;
let cheonriOpener;
const previewImage = cheonriDialog.querySelector('img');
const previewTitle = cheonriDialog.querySelector('h2');

document.querySelectorAll('.cheonri-gallery a').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    cheonriOpener = link;
    previewImage.src = link.href;
    previewImage.alt = link.querySelector('img').alt;
    previewTitle.textContent = link.querySelector('h3').textContent;
    previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    cheonriDialog.showModal();
  });
});

cheonriDialog.addEventListener('click', () => cheonriDialog.close());
cheonriDialog.addEventListener('close', () => {
  document.documentElement.style.overflow = previousOverflow;
  cheonriOpener?.focus({preventScroll: true});
});
