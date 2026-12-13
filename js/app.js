const searchForm = document.querySelector('form');
const cityInput = document.querySelector('#city');
const message = document.querySelector('#message');

searchForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();

  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`,
  );
  const data = await response.json();
  const place = data.results?.[0];
  if (!place) {
    message.textContent = 'City not found';
    return;
  }
  message.textContent = '';
  const { name, country, latitude, longitude } = place;
  console.log(name, country, latitude, longitude);
});
