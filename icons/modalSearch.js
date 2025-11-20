// Filters modal fields as the user types
const modalSearch = document.getElementById('modalSearchInput');
modalSearch?.addEventListener('input', () => {
const q = modalSearch.value.toLowerCase();
document.querySelectorAll('.modal-card-body .field').forEach(field => {
field.style.display = field.innerText.toLowerCase().includes(q) ? '' : 'none';
});
});