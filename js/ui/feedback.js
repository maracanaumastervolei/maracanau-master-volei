const TOAST_DURATION_MS = 4500;

function showToast(message, type = 'info') {
  let region = byId('toastRegion');
  if (!region) {
    region = document.createElement('div');
    region.id = 'toastRegion';
    region.className = 'toast-region';
    region.setAttribute('aria-live', 'polite');
    document.body.appendChild(region);
  }
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
  toast.textContent = message;
  region.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('is-leaving');
    setTimeout(() => toast.remove(), 220);
  }, type === 'error' ? TOAST_DURATION_MS * 1.6 : TOAST_DURATION_MS);
}

function setButtonBusy(button, busy, busyLabel) {
  if (!button) return;
  if (busy) {
    if (!button.dataset.idleLabel) button.dataset.idleLabel = button.innerHTML;
    button.disabled = true;
    button.classList.add('is-busy');
    button.setAttribute('aria-busy', 'true');
    if (busyLabel) button.textContent = busyLabel;
  } else {
    button.disabled = false;
    button.classList.remove('is-busy');
    button.removeAttribute('aria-busy');
    if (button.dataset.idleLabel) {
      button.innerHTML = button.dataset.idleLabel;
      delete button.dataset.idleLabel;
    }
  }
}

async function runWithButton(button, task, { busyLabel = 'Salvando...', successMessage = '' } = {}) {
  if (button && button.disabled) return undefined;
  setButtonBusy(button, true, busyLabel);
  try {
    const result = await task();
    if (successMessage) showToast(successMessage, 'success');
    return result;
  } catch (err) {
    showToast(err && err.message ? err.message : 'Ocorreu um erro inesperado.', 'error');
    return undefined;
  } finally {
    setButtonBusy(button, false);
  }
}

function setInlineFeedback(element, html, tone) {
  if (!element) return;
  const tones = {
    success: 'bg-emerald-50 text-emerald-900 border border-emerald-300',
    error: 'bg-red-50 text-red-900 border border-red-300',
    info: 'bg-sapphire-50 text-sapphire-900 border border-sapphire-100'
  };
  element.className = `p-4 rounded-xl text-xs sm:text-sm font-semibold space-y-2.5 ${tones[tone] || tones.info}`;
  element.innerHTML = html;
  element.classList.remove('hidden');
}

function confirmAction(message) {
  return window.confirm(message);
}
