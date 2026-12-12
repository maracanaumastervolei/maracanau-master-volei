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

async function startApp() {
  bindPublicForms();
  bindGlobalKeys();
  bindVisibilityRefresh();
  toggleEventFeeLabels();
  renderPublicContent();
  await Promise.all([loadPublicContent(), restoreSession()]);
}

startApp();
