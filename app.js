
import express from 'express';
import axios from 'axios';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(morgan('dev'));
app.use(express.static(path.join(__dirname, 'public')));

// Base API endpoints
const COCKTAIL_BASE = 'https://www.thecocktaildb.com/api/json/v1/1';
const ADVICE_BASE = 'https://api.adviceslip.com/advice';

// Home - form + featured random drink
app.get('/', async (req, res) => {
  try {
    const [randomResp, categoriesResp, alcoholicResp, glassResp] = await Promise.all([
      axios.get(`${COCKTAIL_BASE}/random.php`),
      axios.get(`${COCKTAIL_BASE}/list.php?c=list`),
      axios.get(`${COCKTAIL_BASE}/list.php?a=list`),
      axios.get(`${COCKTAIL_BASE}/list.php?g=list`),
    ]);

    const randomDrink = randomResp.data?.drinks?.[0] || null;
    const categories = categoriesResp.data?.drinks?.map(d => d.strCategory) || [];
    const alcoholic = alcoholicResp.data?.drinks?.map(d => d.strAlcoholic) || [];
    const glasses = glassResp.data?.drinks?.map(d => d.strGlass) || [];

    res.render('index', { randomDrink, categories, alcoholic, glasses, error: null });
  } catch (err) {
    res.render('index', { randomDrink: null, categories: [], alcoholic: [], glasses: [], error: 'Could not load starter data. Try again.' });
  }
});

// Search endpoint
app.post('/search', async (req, res) => {
  const { name, ingredient, category, alcoholic, glass } = req.body;

  let queryDesc = [];
  if (name) queryDesc.push(`Name contains "${name}"`);
  if (ingredient) queryDesc.push(`Ingredient "${ingredient}"`);
  if (category) queryDesc.push(`Category "${category}"`);
  if (alcoholic) queryDesc.push(`Alcoholic "${alcoholic}"`);
  if (glass) queryDesc.push(`Glass "${glass}"`);
  if (queryDesc.length === 0) queryDesc.push('Random selection');

  try {
    let drinks = [];

    if (name) {
      const byName = await axios.get(`${COCKTAIL_BASE}/search.php?s=${encodeURIComponent(name)}`);
      drinks = byName.data?.drinks || [];
    } else if (ingredient) {
      const byIng = await axios.get(`${COCKTAIL_BASE}/filter.php?i=${encodeURIComponent(ingredient)}`);
      drinks = byIng.data?.drinks || [];
    } else if (category) {
      const byCat = await axios.get(`${COCKTAIL_BASE}/filter.php?c=${encodeURIComponent(category)}`);
      drinks = byCat.data?.drinks || [];
    } else if (alcoholic) {
      const byAlc = await axios.get(`${COCKTAIL_BASE}/filter.php?a=${encodeURIComponent(alcoholic)}`);
      drinks = byAlc.data?.drinks || [];
    } else if (glass) {
      const byGlass = await axios.get(`${COCKTAIL_BASE}/filter.php?g=${encodeURIComponent(glass)}`);
      drinks = byGlass.data?.drinks || [];
    } else {
      const random = await axios.get(`${COCKTAIL_BASE}/random.php`);
      drinks = random.data?.drinks || [];
    }

    res.render('results', { drinks, queryDesc: queryDesc.join(' • '), error: null });
  } catch (err) {
    res.render('results', { drinks: [], queryDesc: queryDesc.join(' • '), error: 'Search failed. Please refine your filters and try again.' });
  }
});

// Drink details
app.get('/drink/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [drinkResp, adviceResp] = await Promise.all([
      axios.get(`${COCKTAIL_BASE}/lookup.php?i=${encodeURIComponent(id)}`),
      axios.get(ADVICE_BASE, { headers: { 'Cache-Control': 'no-cache' }}),
    ]);
    const drink = drinkResp.data?.drinks?.[0] || null;
    const advice = adviceResp.data?.slip?.advice || null;

    if (!drink) {
      return res.status(404).render('error', { message: 'Drink not found.' });
    }

    // Build ingredients list
    const ingredients = [];
    for (let i = 1; i <= 15; i++) {
      const ing = drink[`strIngredient${i}`];
      const meas = drink[`strMeasure${i}`];
      if (ing && ing.trim() !== '') {
        ingredients.push({ ingredient: ing, measure: meas || '' });
      }
    }

    res.render('details', { drink, ingredients, advice });
  } catch (err) {
    res.status(500).render('error', { message: 'Could not load drink details.' });
  }
});

// Health check
app.get('/health', (req, res) => res.json({ ok: true }));

// 404
app.use((req, res) => {
  res.status(404).render('error', { message: 'Page not found.' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
