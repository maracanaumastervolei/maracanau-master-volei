function bindGlobalKeys() {
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const openModals = Array.from(document.querySelectorAll('[data-modal]:not(.hidden)'));
    const top = openModals[openModals.length - 1];
    if (!top) return;
    const closers = {
      photoLightbox: closeLightbox,
      eventDetailsModal: closeEventDetailsModal,
      contactHubModal: closeContactHubModal,
      registrationSuccessModal: closeRegistrationSuccess,
      sponsorModal: closeSponsorModal,
      ethicsModal: closeEthicsModal,
      adminModal: closeAdminModal
    };
    if (closers[top.id]) closers[top.id]();
  });
}

function bindVisibilityRefresh() {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    const stale = Date.now() - appStore.status.publicLoadedAt > APP_CONFIG.publicRefreshAfterMs;
    if (stale) loadPublicContent({ silent: true });
  });
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || (location.protocol !== 'https:' && location.hostname !== 'localhost')) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch((err) => console.warn('Service worker não registrado:', err));
  });
}

async function startApp() {
  registerServiceWorker();
  bindPublicForms();
  bindGlobalKeys();
  bindVisibilityRefresh();
  toggleEventFeeLabels();
  renderPublicContent();
  await Promise.all([loadPublicContent(), restoreSession()]);
}

startApp();
