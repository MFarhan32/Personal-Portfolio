'use strict';
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu(returnFocus = false) {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  navigation.classList.remove('open');
  if (returnFocus) menuButton.focus();
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  navigation.classList.toggle('open', open);
});
navigation.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && navigation.classList.contains('open')) closeMenu(true); });
document.addEventListener('click', event => { if (!event.target.closest('.header')) closeMenu(); });
matchMedia('(min-width: 601px)').addEventListener('change', event => { if (event.matches) closeMenu(); });
document.querySelector('#year').textContent = new Date().getFullYear();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), {threshold: 0.08});
  document.querySelectorAll('.reveal').forEach(el => { el.classList.add('reveal-ready'); observer.observe(el); });
}
const sections = [...document.querySelectorAll('main section[id]')];
let scrollPending = false;
function updateScroll() {
  const distance = document.documentElement.scrollHeight - innerHeight;
  document.querySelector('.scroll-progress').style.transform = `scaleX(${distance > 0 ? Math.min(scrollY / distance, 1) : 0})`;
  let current = 'home';
  sections.forEach(section => { if (section.getBoundingClientRect().top <= 160) current = section.id; });
  document.querySelectorAll('nav a').forEach(link => {
    const active = link.hash === `#${current}`;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
  });
  scrollPending = false;
}
window.addEventListener('scroll', () => { if (!scrollPending) { scrollPending = true; requestAnimationFrame(updateScroll); } }, {passive:true});
window.addEventListener('resize', updateScroll);
updateScroll();
document.querySelector('.filters').hidden = false;
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.filter').forEach(item => { item.classList.toggle('active', item === button); item.setAttribute('aria-pressed', String(item === button)); });
  let count = 0;
  document.querySelectorAll('.project-card').forEach(card => {
    card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter;
    if (!card.hidden) { count++; card.classList.add('visible'); }
  });
  document.querySelector('#filter-status').textContent = `${count} projects shown.`;
  updateScroll();
}));
const form = document.querySelector('#contactForm');
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const button = form.querySelector('button[type=submit]');
  if (button.disabled) return;
  const status = form.querySelector('.form-status');
  if (form.elements._honey.value) return;
  const original = button.innerHTML;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  button.disabled = true;
  button.textContent = 'Sending…';
  status.className = 'form-status';
  status.textContent = 'Sending your message…';
  try {
    const response = await fetch('https://formsubmit.co/ajax/farhan.baloch9632@gmail.com', {
      method:'POST', headers:{Accept:'application/json'}, body:new FormData(form), signal:controller.signal
    });
    const result = await response.json();
    if (!response.ok || (result.success !== true && result.success !== 'true')) throw new Error('Submission failed');
    status.classList.add('success');
    status.textContent = 'Your message was submitted. Thank you for getting in touch!';
    form.reset();
  } catch (error) {
    status.classList.add('error');
    status.textContent = 'Your message could not be sent. Please try again or email me directly. Your text is still here.';
  } finally {
    clearTimeout(timeout);
    button.disabled = false;
    button.innerHTML = original;
  }
});

// Manual pause remains in effect after pointer/focus leaves the strip.
const toolkitStrip = document.querySelector('.stack-strip');
const toolkitToggle = document.querySelector('.marquee-toggle');
toolkitToggle.hidden = false;
toolkitToggle.addEventListener('click', () => {
  const paused = toolkitStrip.classList.toggle('paused');
  toolkitToggle.setAttribute('aria-pressed', String(paused));
  toolkitToggle.setAttribute('aria-label', paused ? 'Resume toolkit animation' : 'Pause toolkit animation');
  toolkitToggle.textContent = paused ? '▶' : 'Ⅱ';
});
