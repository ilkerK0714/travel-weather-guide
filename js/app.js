const searchForm = document.querySelector('form');
const cityInput = document.querySelector('#city');
const message = document.querySelector('#message');
const results = document.querySelector('#results');

function displayForecast(title, daily) {
  results.textContent = '';

  const heading = document.createElement('h2');
  heading.textContent = title;
  results.append(heading);

  daily.time.forEach((date, index) => {
    const card = document.createElement('article');

    const day = document.createElement('h3');
    day.textContent = date;

    const max = document.createElement('p');
    max.textContent = `High: ${daily.temperature_2m_max[index]}°C`;

    const min = document.createElement('p');
    min.textContent = `Low: ${daily.temperature_2m_min[index]}°C`;

    card.append(day, max, min);
    results.append(card);
  });
}

searchForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  message.textContent = 'Loading...';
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
    message.textContent = '';
    const { name, country, latitude, longitude } = place;
    const forecastResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`,
    );
    if (!forecastResponse.ok) {
      throw new Error(`HTTP ${forecastResponse.status}`);
    }
    const forecastData = await forecastResponse.json();
    displayForecast(`${name}, ${country}`, forecastData.daily);
  } catch (error) {
    message.textContent = 'Something went wrong. Please try again.';
    console.error(error);
  }
});
