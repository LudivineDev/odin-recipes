# Chez Aurélie & Ludivine

The recipe site at https://ludivinedev.github.io/odin-recipes/ (the address keeps its old name so saved links still work). The homepage banner is `images/banner.jpg`, exported from the drawing `images/banner.svg` (after replacing it, raise `banner.jpg?v=3` in `index.html`); the name on it is real text in `index.html`. The tab icon is drawn in `favicon.svg`; `favicon.ico`, `favicon-32.png` and `apple-touch-icon.png` (iPhone home screen) are copies of it. If it changes, raise `?v=2` on the icon links of every page.
The basic website will consist of a main index page which will have links to a few recipes to practice my HTML knowledge

## Adding a new recipe

1. **Pick an image.** Save a photo to `images/` (jpg/png/webp all work — just make sure the file extension matches the actual format).
2. **Create the recipe page.** Copy an existing file in `recipes/` as a starting point (e.g. `recipes/margarita.html`) and save it as `recipes/<your-recipe-slug>.html`. Update:
   - `<html lang="en">` or `<html lang="fr">`
   - `<title>` and the `<h1>`
   - both languages: every recipe is on its page in French and in English. The title, `.meta` line and `.recipe-body` are each written twice, marked `data-lang="fr" lang="fr"` and `data-lang="en" lang="en"`, with the same amounts. `<html lang="...">` is the language it opens in; the flags at the top switch it, and the choice is remembered for the other recipes.
   - `<body data-shelf="...">`: `food`, `baking` or `drinks` (drinks get a taller photo)
   - the `<span>` time and type in `.meta`
   - the `<img>` `src`/`alt`
   - the `Ingredients` list (`<ul class="ing-list">`) and `Instructions` steps (`<ol class="step-list">`)
   - amounts in the ingredients: grams first, then what a Canadian kitchen uses. Flour, sugar, butter, grated cheese and liquids in cups and spoons, `300 g (2½ cups)`, with the cup weights of the Conversion guide; meat, fish, vegetables and pasta in pounds from 100 g up, `600 g (1.3 lb)`, ounces from 20 to 99 g. Salt for curing stays by weight. A decimal comma in French
   - optional: the "Moitié" button, used only on the pâté page for now (`recipes/pate-de-porc.html`). It switches every amount written as `<span data-half="25 g">50 g</span>`.
3. **Add a card on the homepage.** In `index.html`, find the right section and copy an existing `<a class="card">`. There are only three: **Food**, **Baking & basics** and **Drinks**. Please don't add more; the search does the rest. In Food, put it under its heading (Starters, Charcuterie, Salads & sides, Soups or Mains); in Drinks, under **Non-alcoholic** or **Alcoholic**. The heading a card sits under decides its subcategory. Then raise the "See all" number. Update:
   - `href`, image, title, time, and the type (for drinks: Gin, Rum...). If the photo is heavy, put a copy about 1000 pixels wide in `images/small/` for the card.
   - `data-ingredients`: the main ingredients, separated by commas, in the recipe's own language. The search uses these and shows them ("with porc").
   - `data-also` (optional): extra words to find it by, such as `vegetarian` or `dessert`
   - `data-star` (optional): the homepage shows only the starred recipes of each section, in that order (5 for Food and Drinks, 3 for Baking & basics; Food's number 1 is the big photo). To feature a recipe, give it the star number of the one it replaces.

   The search already knows common French/English pairs (porc = pork). To teach it a new pair, add it to `SAME_WORDS` at the top of `search.js`.
4. **Check it locally.** From the project root, run a static server (e.g. `python3 -m http.server 8000`) and open `http://localhost:8000/index.html`. Confirm the card shows up, the image loads, searching for one of its ingredients finds it, and the recipe page looks right.

## Changing the design or the search

Browsers keep old copies of `style.css`, `lang.js`, `half.js`, `refresh.js` and `search.js`. After editing one, raise its number in `style.css?v=13` (every page), `refresh.js?v=2` (every page), `lang.js?v=1` (recipe pages), `half.js?v=2` (the pâté page) or `search.js?v=11` (`index.html`), otherwise visitors can see the new page with the old look.

cd /Users/Ludivine/repos/odin-recipes
git status
git add .
git commit -m "Add recipe name here"
git push
