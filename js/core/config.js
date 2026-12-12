const APP_CONFIG = Object.freeze({
  apiUrl: 'https://script.google.com/macros/s/AKfycbxGnVBWd2HVpS00gzi0bh6CL-MhnMZKlSIkDBwo978oT6GEpFvTKqRJIH16ooz8_l3NtA/exec',
  requestTimeoutMs: 45000,
  carouselIntervalMs: 4000,
  publicRefreshAfterMs: 2 * 60 * 1000,
  sessionStorageKey: 'mm-admin-session',
  teamLogo: 'assets/img/logo-equipe.jpg',
  sponsorLogo: 'assets/img/logo-antero.jpg',
  maxUploadBytes: 10 * 1024 * 1024,
  defaultContact: Object.freeze({
    email: 'contato.maracanaumaster@gmail.com',
    instagramUrl: 'https://www.instagram.com/voleibolmaracanaumaster2027',
    whatsapp: '+5585998149058'
  })
});
