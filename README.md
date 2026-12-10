# odin-recipes
The basic website will consist of a main index page which will have links to a few recipes to practice my HTML knowledge

## Adding a new recipe

1. **Pick an image.** Save a photo to `images/` (jpg/png/webp all work — just make sure the file extension matches the actual format).
2. **Create the recipe page.** Copy an existing file in `recipes/` as a starting point (e.g. `recipes/margarita.html`) and save it as `recipes/<your-recipe-slug>.html`. Update:
   - `<title>` and the `<h1>`
   - the `.recipe-hero` gradient (reuse one of the existing color pairs from another page, or pick two colors that suit the dish)
   - the `<span>` time and category in `.meta`
   - the `<img>` `src`/`alt`
   - the `Ingredients` list (`<ul class="ing-list">`) and `Instructions` steps (`<ol class="step-list">`)
3. **Add a card on the homepage.** In `index.html`, find the `<section>` for the right category (or add a new `<section class="section">` with its own `<h2 class="section-title">` if it doesn't fit an existing one), and add a new `<a class="card">` following the same pattern as the others in that section — `href` to your new recipe page, `data-title` matching the recipe title, the same gradient as the hero, image, time, and category.
4. **Check it locally.** From the project root, run a static server (e.g. `python3 -m http.server 8000`) and open `http://localhost:8000/index.html` — confirm the card shows up in the right section, the image loads, search still finds it, and the recipe page looks right.

cd /Users/Ludivine/repos/odin-recipes
git status
git add .
git commit -m "Add recipe name here"
git push
