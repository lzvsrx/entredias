const key = 'entredias-entrada';
const options = {
  'public-large': 'large',
  'public-contrast': 'contrast',
  'public-spacing': 'extra-spacing',
  'public-simple': 'simple',
};
let preferences = {};
try {
  preferences = JSON.parse(localStorage.getItem(key)) || {};
} catch {
  // Reading options stay available for this page without storage.
}
for (const [id, name] of Object.entries(options)) {
  const field = document.getElementById(id);
  field.checked = Boolean(preferences[name]);
  document.documentElement.classList.toggle(name, field.checked);
  field.addEventListener('change', () => {
    preferences[name] = field.checked;
    document.documentElement.classList.toggle(name, field.checked);
    try {
      localStorage.setItem(key, JSON.stringify(preferences));
    } catch {
      // The preference already applies to the current page.
    }
  });
}
