// French / English switch, on every page. Text is written in both languages, marked data-lang;
// style.css hides the one that is not the page's language. The choice is kept for all pages;
// before any choice, the phone's or computer's own language decides.
// Runs in the <head>, so the right language is there from the first paint.
(() => {
  const page = document.documentElement;
  const chosen = () => {
    let saved = null;
    try { saved = localStorage.getItem('recipe-language'); } catch { /* storage is blocked */ }
    return saved === 'fr' || saved === 'en' ? saved : /^fr/i.test(navigator.language) ? 'fr' : 'en';
  };
  page.lang = chosen();

  document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('.languages button');
    const show = lang => {
      page.lang = lang;
      const title = document.querySelector(`h1[data-lang="${lang}"]`); // recipe pages only
      if (title) document.title = title.textContent;
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.value === lang)));
      document.dispatchEvent(new Event('language')); // the homepage search listens
    };
    buttons.forEach(button => button.addEventListener('click', () => {
      try { localStorage.setItem('recipe-language', button.value); } catch { /* not remembered */ }
      show(button.value);
    }));
    // The back button can bring back a page as it was, in the language of that moment
    window.addEventListener('pageshow', e => { if (e.persisted && page.lang !== chosen()) show(chosen()); });
    show(page.lang);
  });
})();
