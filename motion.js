const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const gallery = document.querySelector('.gallery');
const frames = gallery.querySelector('.frames');
const pause = gallery.querySelector('.pause');
const viewer = document.querySelector('#viewer');
const enlarged = viewer.querySelector('img');
const photos = [...frames.children];
let currentPhoto = 0;
let paused = false;
let visible = false;

photos.forEach((button, index) => {
  const label = document.createElement('span');
  label.textContent = button.textContent;
  const photo = new Image();
  photo.alt = '';
  photo.loading = 'lazy';
  photo.src = 'assets/' + button.dataset.photo + '.webp';
  button.dataset.index = index;
  button.replaceChildren(photo, label);
});

const duplicate = frames.cloneNode(true);
duplicate.setAttribute('aria-hidden', 'true');
duplicate.querySelectorAll('button').forEach(button => button.tabIndex = -1);
frames.after(duplicate);

function updateGallery() {
  const manual = reducedMotion.matches || gallery.matches(':has(.frames button:focus-visible)');
  gallery.classList.toggle('manual', manual);
  gallery.classList.toggle('running', visible && !paused && !viewer.open && !manual && !document.hidden);
  pause.textContent = paused ? 'Reproduzir galeria' : 'Pausar galeria';
}

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updateGallery();
}).observe(gallery);
document.addEventListener('visibilitychange', updateGallery);
reducedMotion.addEventListener('change', updateGallery);
pause.addEventListener('click', () => {
  paused = !paused;
  updateGallery();
});
frames.addEventListener('focusin', event => {
  updateGallery();
  if (event.target.matches(':focus-visible')) event.target.scrollIntoView({block:'nearest', inline:'nearest'});
});
frames.addEventListener('focusout', () => requestAnimationFrame(updateGallery));

function displayPhoto(index, direction = 0) {
  currentPhoto = (index + photos.length) % photos.length;
  const button = photos[currentPhoto];
  enlarged.src = button.querySelector('img').src;
  enlarged.alt = button.textContent;
  viewer.querySelector('span').textContent = button.textContent + ' · ' + (currentPhoto + 1) + '/' + photos.length;
  if (direction && !reducedMotion.matches) {
    enlarged.getAnimations().forEach(animation => animation.cancel());
    enlarged.animate([{transform:'translateX(' + direction * 45 + 'px)', opacity:.3}, {transform:'none',opacity:1}],
      {duration:320, easing:'ease-out'});
  }
}
gallery.querySelector('.reel').addEventListener('click', event => {
  const button = event.target.closest('[data-index]');
  if (!button) return;
  displayPhoto(Number(button.dataset.index));
  viewer.showModal();
  updateGallery();
});
viewer.addEventListener('close', updateGallery);
viewer.querySelectorAll('div button').forEach((button,index) => {
  const step = index === 0 ? -1 : 1;
  button.addEventListener('click', () => displayPhoto(currentPhoto + step, step));
});
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') displayPhoto(currentPhoto - 1, -1);
  if (event.key === 'ArrowRight') displayPhoto(currentPhoto + 1, 1);
});
let startX;
enlarged.addEventListener('touchstart', event => startX = event.touches[0].clientX, {passive:true});
enlarged.addEventListener('touchend', event => {
  const distance = startX - event.changedTouches[0].clientX;
  const step = Math.sign(distance);
  if (Math.abs(distance) > 48) displayPhoto(currentPhoto + step, step);
});

const periods = [...document.querySelectorAll('.periods button')];
periods.forEach((button, index) => {
  button.addEventListener('click', () => {
    const previous = periods.findIndex(item => item.matches('[aria-pressed=true]'));
    periods.forEach(item => {
      const panel = document.getElementById(item.getAttribute('aria-controls'));
      item.setAttribute('aria-pressed', item === button);
      panel.hidden = item !== button;
      panel.style.setProperty('--direction', previous < index ? '25px' : '-25px');
    });
  });
});

document.querySelectorAll('.card-grid img').forEach(image => {
  const frame = document.createElement('div');
  frame.className = 'photo-frame';
  image.before(frame);
  frame.append(image);
});

const header = document.querySelector('.header');
const progress = header.querySelector('.reading-progress');
const sections = [...document.querySelectorAll('main section')];
const links = [...document.querySelectorAll('#nav a')];
function updateHeader() {
  header.classList.toggle('scrolled', scrollY > 34);
  const length = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, scrollY / length)) + ')';
  const current = sections.findLast(section => section.getBoundingClientRect().top <= innerHeight * .35);
  links.forEach(link => {
    if (current && link.hash === '#' + current.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateHeader, {passive:true});
window.addEventListener('resize', updateHeader);
updateHeader();
header.querySelector('.header-book').addEventListener('click', () => setMenu(false));

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const motion = gsap.matchMedia();
  motion.add('(prefers-reduced-motion: no-preference)', () => {
    if (scrollY < 60) {
      gsap.timeline({defaults:{ease:'power3.out', duration:.72, clearProps:'opacity'}})
        .from('.hero-photo', {scale:1.13, duration:1.65}, 0)
        .from('.header .brand, nav a, .header-book', {opacity:0, y:-12, stagger:.045}, 0)
        .from('.hero-eyebrow, h1 span, h1 em, .hero-description', {opacity:0, y:30, stagger:.1}, .08)
        .from('.hero-button', {opacity:0, x:-22}, .49)
        .from('.booking', {opacity:0, y:24}, .42)
        .from('.booking .button', {opacity:0, scale:.9, ease:'back.out(1.6)'}, .62);
    }
    gsap.to('.hero-photo', {
      yPercent:3, ease:'none',
      scrollTrigger:{trigger:'.hero', start:'top top', end:'bottom top', scrub:true}
    });
    const groups = [
      '.amenities', '.introduction > div:not(.intro-photo)', '.section-head', '.card-grid',
      '.offer-grid', '.gallery-head', '.guide .wrap', '.faq-grid > div', '.footer-grid', '.footer-bottom'
    ];
    document.querySelectorAll(groups.join(',')).forEach(group => {
      const items = [...group.children].filter(item => !item.hidden);
      gsap.from(items, {
        opacity:0, y:28, stagger:.09, duration:.68, ease:'power3.out', clearProps:'opacity,transform',
        scrollTrigger:{trigger:group, start:'top 94%', once:true}
      });
    });
    document.querySelectorAll('.intro-photo').forEach(frame => {
      gsap.from(frame, {
        clipPath:'inset(0 100% 0 0)', duration:1, ease:'power3.inOut', clearProps:'clipPath',
        scrollTrigger:{trigger:frame, start:'top 92%', once:true}
      });
      gsap.fromTo(frame.querySelector('img'), {scale:1.16, yPercent:-5}, {
        yPercent:5, ease:'none', scrollTrigger:{trigger:frame, start:'top bottom', end:'bottom top', scrub:true}
      });
    });
    const resize = new ResizeObserver(() => ScrollTrigger.refresh());
    resize.observe(document.querySelector('main'));
    return () => resize.disconnect();
  });
  motion.add('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)', () => {
    const hero = document.querySelector('.hero');
    const pan = gsap.quickTo('.hero-photo', 'xPercent', {duration:.8, ease:'power2.out'});
    const follow = event => pan((.5 - event.clientX / innerWidth) * 4);
    const reset = () => pan(0);
    hero.addEventListener('pointermove', follow);
    hero.addEventListener('pointerleave', reset);
    return () => {
      hero.removeEventListener('pointermove', follow);
      hero.removeEventListener('pointerleave', reset);
    };
  });
}

