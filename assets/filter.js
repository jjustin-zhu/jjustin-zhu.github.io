const filters = document.querySelectorAll('.filters button')
for (const button of filters) button.onclick = () => {
  for (const item of filters) item.setAttribute('aria-pressed',item===button)
  for (const card of document.querySelectorAll('.card')) {
    card.hidden = button.textContent!=='All' && card.dataset.genre!==button.textContent
  }
}
