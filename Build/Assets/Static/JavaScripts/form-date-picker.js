(() => {
  const selector = 'input[data-t3-form-datepicker]';

  const initializeDatePickers = () => {
    for (const input of document.querySelectorAll(selector)) {
      if (!(input instanceof HTMLInputElement) || input.type === 'date') {
        continue;
      }

      input.readOnly = false;
      input.type = 'date';
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeDatePickers, { once: true });
  } else {
    initializeDatePickers();
  }
})();
