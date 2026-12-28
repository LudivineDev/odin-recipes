// French / English switch of the recipe pages. Each page holds both versions, marked data-lang;
// style.css hides the one that is not the page's language. The choice is kept for the next recipes.
// Runs in the <head>, so the right language is there from the first paint.
(() => {
  const page = document.documentElement;
  try {
    const saved = localStorage.getItem('recipe-language');
    if (saved === 'fr' || saved === 'en') page.lang = saved;
  } catch { /* storage is blocked: the page opens in its own language */ }

  document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('.languages button');
    const show = lang => {
      page.lang = lang;
      document.title = document.querySelector(`h1[data-lang="${lang}"]`).textContent;
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.value === lang)));
    };
    buttons.forEach(button => button.addEventListener('click', () => {
      show(button.value);
      try { localStorage.setItem('recipe-language', button.value); } catch { /* not remembered */ }
    }));
    show(page.lang);
  });
})();
