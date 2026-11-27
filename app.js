'use strict';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const header = document.querySelector('.header');
const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu() { navigation.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', String(open)); navigation.classList.toggle('open', open); });
navigation.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && navigation.classList.contains('open')) { closeMenu(); menu.focus(); } });
window.matchMedia('(max-width:800px)').addEventListener('change', closeMenu);
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.remove('pending'); observer.unobserve(entry.target); } }), { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(element => { element.classList.add('pending'); observer.observe(element); });
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) { document.querySelectorAll('.pending').forEach(element => element.classList.remove('pending')); observer.disconnect(); } });
}
let framePending = false;
function updateScroll() { header.classList.toggle('compact', window.scrollY > 60); const offset = !reducedMotion.matches && !document.body.classList.contains('motion-paused') && window.innerWidth >= 1000 ? Math.min(window.scrollY * .14, 85) : 0; document.querySelector('.hero-photo').style.setProperty('--parallax', `${offset}px`); framePending = false; }
window.addEventListener('scroll', () => { if (!framePending) { framePending = true; requestAnimationFrame(updateScroll); } }, { passive: true });
window.addEventListener('resize', updateScroll); updateScroll();
const photoDialog = document.querySelector('#photo-dialog');
document.querySelectorAll('.photo-open').forEach(button => button.addEventListener('click', () => { const image = document.querySelector('#expanded-photo'); image.src = button.dataset.image; image.alt = button.dataset.caption; document.querySelector('#photo-caption').textContent = button.dataset.caption; photoDialog.showModal(); }));
document.querySelectorAll('dialog').forEach(dialog => { dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close()); dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } }); });
document.querySelector('#privacy-open').addEventListener('click', () => document.querySelector('#privacy-dialog').showModal());
document.querySelector('#load-map').addEventListener('click', () => { const frame = document.createElement('iframe'); frame.title = 'Localização do Kendy Coiffeur no Google Maps'; frame.src = 'https://www.google.com/maps?q=Kendy+Coiffeur+CLS+415+Bloco+D+Loja+6+Brasilia&output=embed'; frame.referrerPolicy = 'no-referrer'; frame.setAttribute('allowfullscreen', ''); document.querySelector('#map').replaceChildren(frame); });

const motionToggle = document.querySelector('.motion-toggle');
motionToggle.addEventListener('click', () => {
  const paused = document.body.classList.toggle('motion-paused');
  motionToggle.setAttribute('aria-pressed', String(paused)); updateScroll();
  motionToggle.textContent = paused ? 'Retomar movimento' : 'Pausar movimento';
});
const serviceContent = {
 cor: ['LOIROS E MORENA ILUMINADA', 'Contrastes, mechas e movimento.', 'Veja os resultados do salão e envie uma referência do tom desejado. Informe também o histórico de colorações do seu cabelo.', 'Conversar sobre as mechas'],
 cortes: ['CHANEL, CURTOS E CAMADAS', 'Comprimento e acabamento.', 'Do chanel marcado ao curto com franja. Conte à equipe o comprimento que deseja manter e como costuma finalizar o cabelo.', 'Conversar sobre meu corte'],
 cuidados: ['TRATAMENTOS CAPILARES', 'Conte como está seu cabelo.', 'Consulte os tratamentos disponíveis e converse sobre os cuidados indicados. A escolha do atendimento depende da avaliação do cabelo.', 'Consultar um tratamento'],
 beleza: ['COLORAÇÃO', 'Do castanho ao acobreado.', 'Mudança de tom ou manutenção da cor: envie uma foto atual e a referência que você tem em mente para conversar com a equipe.', 'Conversar sobre a cor']
};
const serviceTabs = [...document.querySelectorAll('[data-service]')];
function selectService(tab) {
  serviceTabs.forEach(item => { const selected = item === tab; item.setAttribute('aria-selected', String(selected)); item.tabIndex = selected ? 0 : -1; });
  const content = serviceContent[tab.dataset.service];
  ['service-kicker', 'service-title', 'service-description', 'service-cta'].forEach((id, index) => { document.getElementById(id).textContent = content[index]; });
  const panel = document.querySelector('#service-panel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.classList.remove('switching');
  requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.add('switching')));
}
serviceTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectService(tab));
  tab.addEventListener('keydown', event => {
    let target;
    if (event.key === 'ArrowRight') target = (index + 1) % serviceTabs.length;
    if (event.key === 'ArrowLeft') target = (index + serviceTabs.length - 1) % serviceTabs.length;
    if (event.key === 'Home') target = 0;
    if (event.key === 'End') target = serviceTabs.length - 1;
    if (target !== undefined) { event.preventDefault(); serviceTabs[target].focus(); selectService(serviceTabs[target]); }
  });
});
const gallery = document.querySelector('.gallery');
const galleryPrevious = document.querySelector('#gallery-prev');
const galleryNext = document.querySelector('#gallery-next');
function updateGalleryControls() {
  galleryPrevious.disabled = gallery.scrollLeft < 5;
  galleryNext.disabled = gallery.scrollLeft >= gallery.scrollWidth - gallery.clientWidth - 5;
}
function moveGallery(direction) {
  const card = gallery.querySelector('.work:not([hidden])');
  if (card) gallery.scrollBy({ left: direction * (card.getBoundingClientRect().width + parseFloat(getComputedStyle(gallery).gap)), behavior: reducedMotion.matches || document.body.classList.contains('motion-paused') ? 'instant' : 'smooth' });
}
galleryPrevious.addEventListener('click', () => moveGallery(-1));
galleryNext.addEventListener('click', () => moveGallery(1));
gallery.addEventListener('scroll', updateGalleryControls, { passive: true });
window.addEventListener('resize', updateGalleryControls);
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
  let count = 0;
  gallery.querySelectorAll('.work').forEach(card => { const visible = button.dataset.filter === 'all' || card.dataset.category === button.dataset.filter; card.hidden = !visible; card.classList.toggle('filtered-in', visible); if (visible) count++; });
  gallery.scrollLeft = 0;
  document.querySelector('#gallery-status').textContent = `${count} ${count === 1 ? 'trabalho para explorar' : 'trabalhos para explorar'}`;
  updateGalleryControls();
}));
updateGalleryControls();

selectService(serviceTabs[0]);
