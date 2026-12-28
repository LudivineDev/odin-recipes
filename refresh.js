// Pull down to refresh, on every page. Safari has its own refresh circle, but a site opened from
// its iPhone Home Screen icon has none, so this runs only there: pull down from the very top
// and let go once the circle is complete. (Same gesture as the portfolio tracker.)
(() => {
  // Any one sign is enough: the iPhone versions differ, but only a browser says "Safari/" in its name
  const fromIcon = navigator.standalone || matchMedia('(display-mode: standalone)').matches
    || (/iPhone|iPad/.test(navigator.userAgent) && !/Safari\//.test(navigator.userAgent));
  if (!fromIcon) return;

  const TRIGGER = 80, HIDDEN = -56;
  const circle = document.createElement('div');
  circle.className = 'refresh';
  circle.setAttribute('role', 'status');
  circle.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="8" pathLength="100"/></svg>';
  document.body.append(circle);
  const ring = circle.querySelector('circle');

  let start = null, pulled = 0, busy = false;
  // Measured on the screen, not the page: iPhone stretches the page down along with the finger
  const finger = e => e.touches[0].screenY;
  const atTop = () => window.scrollY <= 2;
  const place = (y, opacity, turn = 0) => {
    circle.style.transform = `translate(-50%, ${y}px) rotate(${turn}deg)`;
    circle.style.opacity = opacity;
  };
  const hide = () => { circle.classList.add('moving'); place(HIDDEN, 0); };

  // The listeners are passive, so normal scrolling is never blocked
  const on = (name, run) => window.addEventListener(name, run, { passive: true });
  on('touchstart', e => {
    pulled = 0;
    start = busy || e.touches.length !== 1 || !atTop() ? null : finger(e);
  });
  on('touchmove', e => {
    if (start === null) return;
    pulled = (finger(e) - start) * 0.6;
    if (pulled <= 0 || !atTop()) { pulled = 0; hide(); return; }
    const done = Math.min(1, pulled / TRIGGER);
    circle.classList.remove('moving');
    ring.style.strokeDasharray = `${Math.max(4, done * 80)} 100`;
    place(Math.min(pulled, 110) + HIDDEN, Math.min(1, done * 1.4), pulled * 2.2);
  });
  // iPhone can end a pull with touchcancel when its own scrolling takes over: same as letting go
  for (const end of ['touchend', 'touchcancel']) on(end, () => {
    if (start === null) return;
    start = null;
    if (pulled < TRIGGER) { hide(); return; }
    busy = true;
    circle.setAttribute('aria-label', document.documentElement.lang === 'fr' ? 'Actualisation' : 'Refreshing');
    circle.classList.add('moving', 'spinning');
    place(TRIGGER + HIDDEN, 1);
    setTimeout(() => location.reload(), 350);
  });
})();
