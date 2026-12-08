(() => {
  const form = document.querySelector('.contact-form');
  if (!form) return;
  const status = form.querySelector('.form-status');

  const validate = (field) => {
    const input = field.querySelector('input, textarea');
    if (!input) return true;
    let ok = input.checkValidity();
    if (input.type === 'email' && ok) {
      ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value);
    }
    field.classList.toggle('is-invalid', !ok);
    return ok;
  };

  form.querySelectorAll('.field').forEach((field) => {
    const input = field.querySelector('input, textarea');
    if (!input) return;
    input.addEventListener('blur', () => validate(field));
    input.addEventListener('input', () => {
      if (field.classList.contains('is-invalid')) validate(field);
    });
  });

  form.addEventListener('submit', (e) => {
    let valid = true;
    form.querySelectorAll('.field').forEach((field) => {
      if (!validate(field)) valid = false;
    });
    if (!valid) {
      e.preventDefault();
      status.textContent = 'Please fix the highlighted fields.';
      status.dataset.state = 'error';
    } else {
      // Netlify handles real submission; we let default proceed.
      status.textContent = 'Sending…';
      status.dataset.state = 'ok';
    }
  });
})();