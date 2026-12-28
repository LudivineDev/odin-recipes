// "Full recipe / Half" switch, used on the pâté page. Each amount carries its half:
//   <span data-half="25 g">50 g</span>
(() => {
  const LABELS = { fr: ['Quantités', 'Recette entière', 'Moitié'], en: ['Amounts', 'Full recipe', 'Half'] };
  const amounts = [...document.querySelectorAll('[data-half]')];
  const full = amounts.map(el => el.textContent);
  const buttons = [];

  function show(half) {
    amounts.forEach((el, i) => { el.textContent = half ? el.dataset.half : full[i]; });
    document.body.classList.toggle('halved', half);
    buttons.forEach(({ button, isHalf }) => button.setAttribute('aria-pressed', String(half === isHalf)));
  }

  for (const body of document.querySelectorAll('.recipe-body')) {
    const [name, ...choices] = LABELS[body.dataset.lang];
    const group = document.createElement('div');
    group.className = 'portion';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', name);
    choices.forEach((label, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', () => show(i === 1));
      buttons.push({ button, isHalf: i === 1 });
      group.append(button);
    });
    body.querySelector('.ing-list').closest('.recipe-section').querySelector('h2').after(group);
  }
  show(false);
})();
