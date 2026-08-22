const header = document.querySelector('header.site');
const sectionsRoot = document.getElementById('sections');
const statusLine = document.getElementById('status-line');
const countBadge = document.getElementById('count-badge');
const searchInput = document.getElementById('search');
const clearBtn = document.getElementById('clear-btn');
const sections = Array.from(sectionsRoot.querySelectorAll('.section'));
const cards = Array.from(sectionsRoot.querySelectorAll('.card'));
const navItems = Array.from(document.querySelectorAll('.bottom-nav .nav-item'));

countBadge.textContent = cards.length + ' recipes';

function updateHeaderHeight(){
  document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px');
}
updateHeaderHeight();
window.addEventListener('resize', updateHeaderHeight);

function normalize(s){
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

let activeCategory = 'all';
let emptyState = null;

function applyFilters(){
  const q = normalize(searchInput.value.trim());
  clearBtn.classList.toggle('show', q.length > 0);

  let visibleCount = 0;
  for(const section of sections){
    const sectionMatchesCategory = activeCategory === 'all' || section.dataset.section === activeCategory;
    let sectionVisible = 0;
    for(const card of section.querySelectorAll('.card')){
      const title = normalize(card.dataset.title || '');
      const match = sectionMatchesCategory && (q === '' || title.includes(q));
      card.style.display = match ? '' : 'none';
      if(match) sectionVisible++;
    }
    section.style.display = sectionVisible > 0 ? '' : 'none';
    visibleCount += sectionVisible;
  }

  if(emptyState){ emptyState.remove(); emptyState = null; }
  if(visibleCount === 0){
    emptyState = document.createElement('div');
    emptyState.className = 'empty';
    emptyState.innerHTML = q === ''
      ? '<b>No recipes in this category yet.</b>'
      : '<b>No recipes match that search.</b>Try a different dish.';
    sectionsRoot.appendChild(emptyState);
  }

  statusLine.innerHTML = q === ''
    ? ''
    : (visibleCount
        ? `<b>${visibleCount}</b> match${visibleCount === 1 ? '' : 'es'} for "${searchInput.value.trim()}"`
        : `No matches for "${searchInput.value.trim()}"`);
}

searchInput.addEventListener('input', applyFilters);
clearBtn.addEventListener('click', () => { searchInput.value=''; applyFilters(); searchInput.focus(); });

navItems.forEach(item => {
  item.addEventListener('click', () => {
    activeCategory = item.dataset.filter;
    navItems.forEach(i => i.classList.toggle('active', i === item));
    applyFilters();
  });
});
