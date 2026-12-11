const searchForm = document.querySelector('form');
const cityInput = document.querySelector('#city');
const message = document.querySelector('#message');

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  console.log(city);
});
