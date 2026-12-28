// Homepage search and category filter.
// Everything comes from the cards in index.html: the title, the small print,
// data-ingredients and data-ingredients-fr (the same list in both languages, shown in results
// as "with …") and data-also (extra words, never shown). Both languages are always searched.

// Words that mean the same thing. Add a line here to teach the search a new pair.
const SAME_WORDS = [
  'pork porc', 'beef boeuf', 'chicken poulet volaille poultry', 'duck canard volaille poultry', 'lamb agneau',
  'meat viande', 'liver foie', 'ham jambon', 'sausage saucisson saucisse', 'fish poisson', 'salmon saumon',
  'lobster homard', 'crab crabe', 'salt sel', 'anchovy anchois', 'egg oeuf', 'milk lait', 'butter beurre', 'cream creme',
  'cheese fromage', 'flour farine', 'yeast levure', 'sugar sucre', 'garlic ail', 'onion oignon',
  'shallot echalote', 'mushroom champignon', 'tomato tomate', 'carrot carotte', 'zucchini courgette',
  'eggplant aubergine', 'cabbage chou', 'cucumber concombre', 'avocado avocat', 'pea pois',
  'lentil lentille', 'arugula roquette rocket', 'chestnut marron', 'caper capre', 'lemon citron',
  'apple pomme', 'strawberry fraise', 'cranberry canneberge', 'grapefruit pamplemousse', 'mint menthe',
  'basil basilic', 'parsley persil', 'cilantro coriandre coriander', 'thyme thym', 'rosemary romarin', 'bay laurier laurel', 'dill aneth',
  'mustard moutarde', 'cinnamon cannelle', 'ginger gingembre', 'chili piment', 'wine vin', 'rum rhum',
  'whiskey whisky bourbon', 'coffee cafe espresso', 'chocolate chocolat', 'cider cidre', 'bread pain',
  'dough pate', 'bean haricot', 'turmeric curcuma', 'almond amande', 'alcohol alcool', 'spinach epinard', 'broccoli brocoli', 'vegetable legume', 'shrimp crevette', 'coconut coco', 'lemongrass citronnelle', 'banana banane', 'pickle cornichon', 'soup soupe', 'salad salade', 'cookie biscuit', 'christmas noel', 'meatball boulette',
  'stew mijote', 'starter entree appetizer', 'main plat', 'drink boisson cocktail', 'vegetarian vegetarien',
];
const FILLER = new Set('a au aux avec and de des du en et for la le les of or ou pour sans the with'.split(' '));

const plain = s => s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// "tomatoes" and "tomato", "anchovies" and "anchovy", "œufs" and "œuf" become the same word
const stem = w => w.length < 4 ? w : w.replace(/oes$/, 'o').replace(/[sx]$/, '').replace(/y$/, 'ie');
// Without its accent, "pâtes" (pasta) looks the same as pâté and pâte (dough)
const pasta = s => s.replace(/(^|[^\p{L}])pâtes(?!\p{L})(?!\s+[àa]\s)/giu, '$1pasta');
const words = s => (plain(pasta(s)).match(/[a-z0-9]+/g) || []).map(stem);

const synonyms = new Map();
for (const line of SAME_WORDS) {
  const group = words(line);
  for (const w of group) synonyms.set(w, new Set([...(synonyms.get(w) || []), ...group]));
}

// What this script writes on the page
const TEXTS = {
  en: {
    placeholder: 'Dish or ingredient', search: 'Search by dish or ingredient', clear: 'Clear search', with: 'with ',
    count: n => `${n} ${n === 1 ? 'recipe' : 'recipes'}`, closest: text => `, closest spelling to “${text}”`,
    notHere: text => `Nothing here for “${text}”`, elsewhere: n => `Show ${n} in all recipes`,
    none: text => `No recipe matches “${text}”`, help: 'Try fewer words, or a single ingredient such as pork, lemon or gin.',
  },
  fr: {
    placeholder: 'Plat ou ingrédient', search: 'Chercher un plat ou un ingrédient', clear: 'Effacer la recherche', with: 'avec ',
    count: n => `${n} ${n === 1 ? 'recette' : 'recettes'}`, closest: text => `, orthographe la plus proche de « ${text} »`,
    notHere: text => `Rien ici pour « ${text} »`, elsewhere: n => `Voir ${n} dans toutes les recettes`,
    none: text => `Aucune recette pour « ${text} »`, help: 'Essayez moins de mots, ou un seul ingrédient comme porc, citron ou gin.',
  },
};
const lang = () => document.documentElement.lang;
const texts = () => TEXTS[lang()];

const byId = id => document.getElementById(id);
const input = byId('search'), clearBtn = byId('clear-btn'), status = byId('status');
const shelvesBox = byId('shelves'), results = byId('results');
const tabs = [...document.querySelectorAll('.categories button')];
const kinds = [...document.querySelectorAll('.kinds button')];
const shelfOf = el => el.closest('.shelf').dataset.shelf;
const shelves = [...document.querySelectorAll('.shelf')];

// The subcategory heading a card sits under (Baking has none)
function headingOf(card) {
  let el = card.previousElementSibling;
  while (el && !el.matches('.group')) el = el.previousElementSibling;
  return el ? el.dataset : {};
}

// The words of an element in both languages, one piece of text at a time
const written = el => el.children.length ? [...el.children].flatMap(written) : words(el.textContent);

const recipes = shelves.flatMap(shelf => [...shelf.querySelectorAll('.card')].map(card => {
  const heading = headingOf(card);
  const list = text => (text || '').split(',').map(s => s.trim()).filter(Boolean);
  const french = list(card.dataset.ingredientsFr);
  return {
    card, shelf: shelf.dataset.shelf, kind: heading.kind,
    title: written(card.querySelector('.card-title')),
    about: words([
      card.dataset.also || '', heading.also || '',
    ].join(' ')).concat(written(card.querySelector('.card-meta')), written(shelf.querySelector('h2'))),
    ingredients: list(card.dataset.ingredients).map((en, i) => ({ en, fr: french[i], words: words(`${en} ${french[i]}`) })),
  };
}));

let shelf = 'all';
let kind = ''; // subcategory inside Food or Drinks, such as Soup; empty for all

// Number of typos between two words
function typos(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

// Best place where one recipe matches one test: title first, then small print, then ingredients
function place(recipe, test) {
  if (recipe.title.some(test)) return { score: 3 };
  if (recipe.about.some(test)) return { score: 2 };
  const found = recipe.ingredients.find(i => i.words.some(test));
  return found && { score: 1, why: found };
}

// Match one typed word against every recipe: whole word, else start of a word, else close spelling
function matchWord(word) {
  const same = synonyms.get(word) || new Set([word]);
  const starts = w => w.startsWith(word);
  const allowed = word.length >= 7 ? 2 : word.length >= 4 ? 1 : 0;
  const run = test => new Map(recipes.map(r => [r, place(r, test)]).filter(([, hit]) => hit));

  const hits = run(w => same.has(w));
  if (hits.size) {
    for (const r of recipes) if (!hits.has(r) && r.title.some(starts)) hits.set(r, { score: 2.5 });
    for (const [r, hit] of hits) if (r.title.includes(word)) hits.set(r, { ...hit, score: 4 });
    return { hits };
  }
  const partial = run(starts);
  if (partial.size) return { hits: partial };
  return { hits: allowed ? run(w => typos(word, w) <= allowed) : new Map(), guessed: true };
}

function search(text) {
  // "sans" and "without" are normally skipped, but here they change the meaning
  const all = words(text.replace(/\b(sans|without)\s+(alcool|alcohol)/gi, 'no alcohol'));
  const useful = all.filter(w => !FILLER.has(w));
  const matches = (useful.length ? useful : all).map(matchWord);
  const found = matches.length === 0 ? [] : recipes
    .filter(r => matches.every(m => m.hits.has(r)))
    .map(recipe => {
      const hits = matches.map(m => m.hits.get(recipe));
      return {
        recipe,
        score: hits.reduce((sum, h) => sum + h.score, 0),
        why: [...new Set(hits.map(h => h.why).filter(Boolean))],
      };
    })
    .sort((a, b) => b.score - a.score);
  return { found, guessed: matches.some(m => m.guessed) };
}

function resultCard({ recipe, why }) {
  const card = recipe.card.cloneNode(true);
  card.removeAttribute('data-star');
  if (why.length) {
    const note = document.createElement('span');
    const names = document.createElement('b');
    names.textContent = why.map(ingredient => ingredient[lang()]).join(', ');
    note.append(texts().with, names);
    card.querySelector('.card-meta').append(note);
  }
  return card;
}

function linkButton(label, action) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'link-btn'; b.textContent = label;
  b.addEventListener('click', action);
  return b;
}

function emptyMessage(text, elsewhere) {
  const box = document.createElement('div');
  box.className = 'empty';
  const title = document.createElement('p'), help = document.createElement('p');
  if (elsewhere) {
    title.textContent = texts().notHere(text);
    help.append(linkButton(texts().elsewhere(elsewhere), () => goTo('all')));
  } else {
    title.textContent = texts().none(text);
    help.textContent = texts().help;
  }
  box.append(title, help);
  return box;
}

function render() {
  const text = input.value.trim();
  const { found, guessed } = text ? search(text) : { found: recipes.map(recipe => ({ recipe })), guessed: false };
  const shown = found.filter(f => shelf === 'all' || f.recipe.shelf === shelf);

  // "browsing" shrinks the big opening photo into a slim bar, leaving the page to the recipes
  document.body.classList.toggle('browsing', !!text || shelf !== 'all');
  input.placeholder = texts().placeholder;
  input.setAttribute('aria-label', texts().search);
  clearBtn.setAttribute('aria-label', texts().clear);
  clearBtn.hidden = !input.value;
  for (const tab of tabs) {
    const id = tab.dataset.shelf;
    const n = id === 'all' ? found.length : found.filter(f => f.recipe.shelf === id).length;
    tab.querySelector('.n').textContent = n;
    tab.classList.toggle('none', n === 0);
    tab.setAttribute('aria-pressed', String(id === shelf));
  }

  shelvesBox.hidden = !!text;
  results.hidden = !text;
  results.className = shown.length ? 'wrap grid' : 'wrap';
  results.replaceChildren(...(!text ? [] : shown.length ? shown.map(resultCard) : [emptyMessage(text, found.length)]));
  for (const s of shelves) s.hidden = shelf !== 'all' && s.dataset.shelf !== shelf;
  for (const r of recipes) r.card.hidden = !!kind && r.kind !== kind;
  for (const h of document.querySelectorAll('.group')) h.hidden = !!kind; // one kind needs no headings
  for (const b of kinds) b.setAttribute('aria-pressed', String(b.dataset.kind === kind));

  status.textContent = !text || !shown.length ? '' :
    texts().count(shown.length) + (guessed ? texts().closest(text) : '');
}

// The address holds the search and category, so the back button and links bring them back
function address() {
  const p = new URLSearchParams();
  if (input.value.trim()) p.set('q', input.value.trim());
  if (shelf !== 'all') p.set('in', shelf);
  if (kind) p.set('kind', kind);
  return p.toString() ? '?' + p : location.pathname;
}
let before = '';
function readAddress() {
  const p = new URLSearchParams(location.search);
  input.value = before = p.get('q') || '';
  shelf = tabs.some(t => t.dataset.shelf === p.get('in')) ? p.get('in') : 'all';
  kind = kinds.some(b => shelfOf(b) === shelf && b.dataset.kind === p.get('kind')) ? p.get('kind') : '';
  render();
}

let saving;
function update() {
  const wasBrowsing = document.body.classList.contains('browsing');
  render();
  window.scrollTo(0, 0);
  clearTimeout(saving);
  // Leaving the front page adds a step for the back button; typing on does not
  if (!wasBrowsing && document.body.classList.contains('browsing')) history.pushState(null, '', address());
  else saving = setTimeout(() => history.replaceState(null, '', address()), 250);
}
function goTo(id, k = '') { shelf = id; kind = k; update(); }

input.addEventListener('input', () => {
  const text = input.value.trim();
  if (!before && text) { shelf = 'all'; kind = ''; } // a new search always looks everywhere
  before = text;
  update();
});
byId('search-form').addEventListener('submit', e => { e.preventDefault(); input.blur(); });
clearBtn.addEventListener('click', () => { input.value = before = ''; update(); input.focus(); });
for (const b of [...tabs, ...document.querySelectorAll('.see-all')]) b.addEventListener('click', () => goTo(b.dataset.shelf));
for (const b of kinds) b.addEventListener('click', () => goTo(shelfOf(b), b.dataset.kind));
window.addEventListener('popstate', () => { clearTimeout(saving); readAddress(); });

readAddress();
document.addEventListener('language', render);
