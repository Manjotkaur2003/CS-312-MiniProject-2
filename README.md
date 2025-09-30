
# CS-312 MiniProject 2 — MixFinder

A responsive Node.js + Express + EJS app that integrates **TheCocktailDB** (no auth, CORS-enabled) to search and display cocktail recipes with images. It also calls the **Advice Slip** API to show a fun tip on the recipe page.

## Features
- Search cocktails by **name**, **ingredient**, **category**, **alcoholic type**, or **glass** (category feature ✔️)
- Random featured drink on the home page
- Detailed recipe view with ingredients and measures
- Bonus: **Second API** — Advice Slip shown on details page
- Robust error handling + responsive Bootstrap UI

## Tech
- Node.js, Express, EJS, Axios, Bootstrap 5

## Run Locally
```bash
npm install
npm run start
# Open http://localhost:3000
```

## API Notes
- TheCocktailDB docs: https://www.thecocktaildb.com/api.php
- Advice Slip: https://api.adviceslip.com/

Both are public and do **not** require authentication keys for the used endpoints.

## Project Structure
```
app.js
views/
  layout.ejs
  index.ejs
  results.ejs
  details.ejs
  error.ejs
  partials/hero.ejs
public/
  css/styles.css
package.json
README.md
```

## Demo Flow
1. Land on `/` → browse a random featured drink + use the search form.
2. Submit search → results grid with images.
3. Click a drink → details page with ingredients, steps, and a tip from Advice Slip.

## Troubleshooting
- If an API call fails, the app shows a friendly error and keeps working.
- Ensure your network allows outbound HTTPS calls.
