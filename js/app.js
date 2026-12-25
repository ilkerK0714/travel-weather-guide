const searchForm = document.querySelector('form');
const cityInput = document.querySelector('#city');
const message = document.querySelector('#message');
const results = document.querySelector('#results');
const favoritesList = document.querySelector('#favorites-list');
const WEATHER_CODES = {
  0: '☀️ Clear sky',
  1: '🌤️ Mainly clear',
  2: '⛅ Partly cloudy',
  3: '☁️ Overcast',
  45: '🌫️ Fog',
  48: '🌫️ Rime fog',
  51: '🌦️ Light drizzle',
  53: '🌦️ Drizzle',
  55: '🌧️ Heavy drizzle',
  61: '🌦️ Light rain',
  63: '🌧️ Rain',
  65: '🌧️ Heavy rain',
  71: '🌨️ Light snow',
  73: '🌨️ Snow',
  75: '❄️ Heavy snow',
  80: '🌦️ Light showers',
  81: '🌧️ Showers',
  82: '🌧️ Heavy showers',
  95: '⛈️ Thunderstorm',
};

let favorites = JSON.parse(localStorage.getItem('favorites')) ?? [];

function renderFavorites() {
  favoritesList.textContent = '';

  favorites.forEach((favorite) => {
    const item = document.createElement('li');
    const openButton = document.createElement('button');
    openButton.type = 'button';
    openButton.textContent = `${favorite.name}, ${favorite.country}`;
    openButton.addEventListener('click', () => showForecast(favorite));
    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.textContent = 'Remove';
    removeButton.setAttribute('aria-label', `Remove ${favorite.name}`);
    removeButton.addEventListener('click', () => removeFavorite(favorite));
    item.append(openButton, removeButton);
    favoritesList.append(item);
  });
}

function removeFavorite(place) {
  favorites = favorites.filter(
    (item) => !(item.name === place.name && item.country === place.country),
  );
  localStorage.setItem('favorites', JSON.stringify(favorites));
  renderFavorites();
}

function addFavorite(place) {
  const { name, country, latitude, longitude } = place;

  const alreadySaved = favorites.some(
    (item) => item.name === name && item.country === country,
  );
  if (alreadySaved) {
    message.textContent = `${name} is already in your favorites.`;
    return;
  }

  favorites.push({ name, country, latitude, longitude });
  localStorage.setItem('favorites', JSON.stringify(favorites));
  renderFavorites();
  message.textContent = `${name} added to favorites.`;
}

function displayForecast(title, daily) {
  results.textContent = '';

  const heading = document.createElement('h2');
  heading.textContent = title;
  results.append(heading);

  daily.time.forEach((date, index) => {
    const card = document.createElement('article');

    const day = document.createElement('h3');
    day.textContent = new Date(`${date}T00:00`).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

    const max = document.createElement('p');
    max.textContent = `High: ${daily.temperature_2m_max[index]}°C`;

    const min = document.createElement('p');
    min.textContent = `Low: ${daily.temperature_2m_min[index]}°C`;

    const condition = document.createElement('p');
    condition.textContent =
      WEATHER_CODES[daily.weather_code[index]] ?? 'Unknown';
    card.append(day, condition, max, min);
    results.append(card);
  });
}

async function showForecast(place) {
  message.textContent = 'Loading...';
  results.textContent = '';
  try {
    const { name, country, latitude, longitude } = place;
    const forecastResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`,
    );
    if (!forecastResponse.ok) {
      throw new Error(`HTTP ${forecastResponse.status}`);
    }
    const forecastData = await forecastResponse.json();
    displayForecast(`${name}, ${country}`, forecastData.daily);
    const favoriteButton = document.createElement('button');
    favoriteButton.type = 'button';
    favoriteButton.textContent = 'Add to favorites';
    favoriteButton.addEventListener('click', () => addFavorite(place));
    results.append(favoriteButton);
    message.textContent = '';
  } catch (error) {
    message.textContent = 'Something went wrong. Please try again.';
    console.error(error);
  }
}

searchForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  message.textContent = 'Loading...';
  results.textContent = '';
  try {
    const response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`,
    );
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    const place = data.results?.[0];
    if (!place) {
      message.textContent = 'City not found';
      return;
    }
    await showForecast(place);
  } catch (error) {
    message.textContent = 'Something went wrong. Please try again.';
    console.error(error);
  }
});
renderFavorites();

const currencyForm = document.querySelector('#currency-form');
const amountInput = document.querySelector('#amount');
const fromSelect = document.querySelector('#from');
const toSelect = document.querySelector('#to');
const currencyResult = document.querySelector('#currency-result');

currencyForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const amount = amountInput.value;
  const from = fromSelect.value;
  const to = toSelect.value;

  if (from === to) {
    currencyResult.textContent = 'Please choose two different currencies.';
    return;
  }

  currencyResult.textContent = 'Loading...';

  try {
    const response = await fetch(
      `https://api.frankfurter.dev/v1/latest?amount=${amount}&base=${from}&symbols=${to}`,
    );
    if (!response.ok) {
      throw new Error('Request failed');
    }
    const data = await response.json();
    currencyResult.textContent = `${amount} ${from} = ${data.rates[to]} ${to}`;
  } catch (error) {
    currencyResult.textContent = 'Something went wrong. Please try again.';
  }
});
