// "Recette entière / Moitié" switch, used on the pâté page. Each amount carries its half:
//   <span data-half="25 g">50 g</span>
(() => {
  const amounts = [...document.querySelectorAll('[data-half]')];
  const full = amounts.map(el => el.textContent);

  const choices = document.createElement('div');
  choices.className = 'portion';
  choices.setAttribute('role', 'group');
  choices.setAttribute('aria-label', 'Quantités');

  const buttons = ['Recette entière', 'Moitié'].map((label, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => show(i === 1));
    choices.append(button);
    return button;
  });

  function show(half) {
    amounts.forEach((el, i) => { el.textContent = half ? el.dataset.half : full[i]; });
    document.body.classList.toggle('halved', half);
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(half === (i === 1))));
  }

  document.querySelector('.ing-list').closest('.recipe-section').querySelector('h2').after(choices);
  show(false);
})();
