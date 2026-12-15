const EVENT_FILTERS = ['Todos', 'Torneio', 'Copa', 'Amistoso', 'Confraternização'];
const GALLERY_FILTERS = ['Todas', 'Vídeos', 'Treinos & Rachas', 'Campeonatos', 'Confraternização'];
const MASTER_TIER = 'PATROCINADOR MASTER';
const DEFAULT_LOCATION = 'Maracanaú – CE';
const PLAY_ICON = '<svg class="w-7 h-7 ml-0.5" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"/></svg>';

const publicViewState = {
  eventFilter: 'Todos',
  galleryFilter: 'Todas'
};

const FALLBACK_HERO_SLIDE = {
  id: '',
  mediaType: 'image',
  category: 'Categorias 40+ • 45+ • 50+',
  title: 'Maracanaú Master Vôlei Masculino',
  description: 'Categorias 40+, 45+ e 50+ representando Maracanaú – Ceará dentro e fora das quadras.',
  url: APP_CONFIG.teamLogo
};

function emptyState(message, extraClass = '') {
  return `<div class="col-span-full p-8 rounded-2xl bg-slate-50 border border-slate-200 text-center text-sm text-ink-500 ${extraClass}">${escapeHtml(message)}</div>`;
}

function mediaLabel(item) {
  return item.mediaType === 'video' ? `VÍDEO • ${item.category}` : item.category;
}

function goToSection(id) {
  const target = byId(id);
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  toggleHidden(byId('mobileNavMenu'), true);
}

function toggleMobileMenu() {
  const menu = byId('mobileNavMenu');
  if (menu) menu.classList.toggle('hidden');
}

function openModal(id) {
  toggleHidden(byId(id), false);
  document.body.classList.add('overflow-hidden');
}

function closeModal(id) {
  toggleHidden(byId(id), true);
  const anyOpen = document.querySelectorAll('[data-modal]:not(.hidden)').length > 0;
  if (!anyOpen) document.body.classList.remove('overflow-hidden');
}

function openSponsorModal() { openModal('sponsorModal'); }
function closeSponsorModal() { closeModal('sponsorModal'); }
function openEthicsModal() { openModal('ethicsModal'); }
function closeEthicsModal() { closeModal('ethicsModal'); }

// ---------------------------------------------------------------- hero carousel

function heroSlides() {
  const photos = appStore.content.photos;
  const featured = photos.filter((p) => p.inHero);
  const list = featured.length ? featured : photos;
  return list.length ? list : [FALLBACK_HERO_SLIDE];
}

function renderHeroSlide(item, index, items) {
  const mediaBox = byId('heroCarouselMediaContainer');
  if (!mediaBox || !item) return;

  if (item.mediaType === 'video') {
    mediaBox.innerHTML = videoPlayerHtml(item.url);
    toggleHidden(byId('heroCarouselGradient'), true);
  } else {
    const fit = isTeamAsset(item.url) ? 'object-contain bg-white p-5' : 'object-cover';
    mediaBox.innerHTML = imageTag({ src: item.url, alt: item.title, className: `w-full h-full ${fit} slide-fade` });
    toggleHidden(byId('heroCarouselGradient'), false);
  }

  byId('heroCarouselTag').textContent = mediaLabel(item);
  byId('heroCarouselTitle').textContent = item.title;
  byId('heroCarouselDesc').textContent = item.description || '';
  byId('heroCarouselDots').innerHTML = items.length < 2 ? '' : items.map((_, idx) => `
    <button type="button" onclick="goToHeroSlide(${idx})" class="h-2.5 rounded-full transition-all cursor-pointer ${idx === index ? 'w-7 bg-trophy-400' : 'w-2.5 bg-white/60 hover:bg-white'}" aria-label="Slide ${idx + 1}"></button>
  `).join('');
}

const heroCarousel = new AutoCarousel({
  getItems: heroSlides,
  render: renderHeroSlide,
  shouldHold: (item) => item && item.mediaType === 'video',
  preload: (item) => item && item.mediaType !== 'video' && preloadImage(item.url)
});

function nextHeroSlide() { heroCarousel.next(); }
function prevHeroSlide() { heroCarousel.prev(); }
function goToHeroSlide(index) { heroCarousel.goTo(index); }

// ---------------------------------------------------------------- sponsor rotator

function rotatorSponsors() {
  const active = appStore.content.sponsors.filter((s) => !s.available);
  return active.length ? active : appStore.content.sponsors;
}

function sponsorLogoHtml(sponsor, imgClass, fallbackClass) {
  if (sponsor.logo) {
    return imageTag({ src: sponsor.logo, alt: sponsor.nome, className: imgClass, hideOnError: true });
  }
  return `<div class="${fallbackClass}">${escapeHtml(sponsor.nome)}</div>`;
}

function renderSponsorSlide(sponsor, index, items) {
  const box = byId('sponsorRotatorBox');
  toggleHidden(box, !sponsor);
  if (!sponsor) {
    byId('spRotatorDots').innerHTML = '';
    return;
  }
  byId('spRotatorLogoWrap').innerHTML = sponsorLinkWrap(sponsor, sponsorLogoHtml(
    sponsor,
    'max-h-full max-w-full object-contain slide-fade',
    'font-display text-lg font-extrabold uppercase text-sapphire-900 text-center leading-tight'
  ), 'flex items-center justify-center w-full h-full');
  byId('spRotatorTier').textContent = sponsor.tier;
  byId('spRotatorName').textContent = sponsor.nome;
  byId('spRotatorDesc').textContent = sponsor.descricao || '';
  const rotatorLink = byId('spRotatorLink');
  if (rotatorLink) rotatorLink.innerHTML = sponsorLinkBadge(sponsor, 'mt-1.5');
  byId('spRotatorDots').innerHTML = items.length < 2 ? '' : items.map((_, idx) => `
    <button type="button" onclick="goToSponsorSlide(${idx})" class="h-2 rounded-full transition-all cursor-pointer ${idx === index ? 'w-6 bg-cyanbrand-600' : 'w-2 bg-slate-300 hover:bg-slate-400'}" aria-label="Patrocinador ${idx + 1}"></button>
  `).join('');
}

const sponsorCarousel = new AutoCarousel({
  getItems: rotatorSponsors,
  render: renderSponsorSlide,
  preload: (sponsor) => sponsor && sponsor.logo && preloadImage(sponsor.logo)
});

function nextSponsorSlide() { sponsorCarousel.next(); }
function prevSponsorSlide() { sponsorCarousel.prev(); }
function goToSponsorSlide(index) { sponsorCarousel.goTo(index); }

// ---------------------------------------------------------------- gallery

function setFilterButtons(prefix, options, active, activeClass, idleClass) {
  options.forEach((option) => {
    const button = byId(`${prefix}-${option}`);
    if (button) button.className = option === active ? activeClass : idleClass;
  });
}

function filterGallery(category) {
  publicViewState.galleryFilter = category;
  setFilterButtons(
    'galFilter', GALLERY_FILTERS, category,
    'px-4 py-2 rounded-xl bg-sapphire-900 text-white text-xs font-extrabold uppercase cursor-pointer',
    'px-4 py-2 rounded-xl bg-slate-100 hover:bg-cyanbrand-50 text-ink-700 text-xs font-extrabold uppercase cursor-pointer'
  );
  renderPublicGallery();
}

function galleryThumbHtml(item) {
  if (item.mediaType !== 'video') {
    const fit = isTeamAsset(item.url) ? 'object-contain bg-white p-4' : 'object-cover';
    return imageTag({ src: item.url, alt: item.title, className: `w-full h-full ${fit} group-hover:scale-105 transition duration-500` });
  }
  const video = describeVideo(item.url);
  const poster = video.thumbnail
    ? imageTag({ src: video.thumbnail, alt: item.title, className: 'w-full h-full object-cover group-hover:scale-105 transition duration-500' })
    : '<div class="w-full h-full bg-sapphire-950"></div>';
  return `${poster}
    <div class="absolute inset-0 bg-sapphire-950/35 flex items-center justify-center">
      <div class="w-14 h-14 rounded-full bg-trophy-400 text-sapphire-950 flex items-center justify-center shadow-xl">${PLAY_ICON}</div>
    </div>`;
}

function renderPublicGallery() {
  const grid = byId('publicGalleryGrid');
  if (!grid) return;
  const { photos } = appStore.content;
  const filter = publicViewState.galleryFilter;
  const filtered = filter === 'Todas'
    ? photos
    : photos.filter((p) => (filter === 'Vídeos' ? p.mediaType === 'video' || p.category === 'Vídeos' : p.category === filter));

  if (!filtered.length) {
    grid.innerHTML = emptyState('Nenhuma foto ou vídeo publicado nesta categoria ainda.');
    return;
  }

  grid.innerHTML = filtered.map((item) => `
    <button type="button" onclick="openLightbox('${escapeHtml(item.id)}')" class="elevated-card rounded-2xl overflow-hidden cursor-pointer group flex flex-col text-left">
      <div class="relative w-full aspect-[16/10] bg-slate-100 overflow-hidden">
        ${galleryThumbHtml(item)}
        <span class="absolute top-3 left-3 px-3 py-1 rounded-full bg-sapphire-900/90 text-trophy-400 text-[10px] font-extrabold uppercase tracking-wider">${escapeHtml(mediaLabel(item))}</span>
        ${item.inHero ? '<span class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-cyanbrand-600 text-white text-[10px] font-extrabold uppercase">Home</span>' : ''}
      </div>
      <div class="p-5 flex-1 flex flex-col justify-between w-full">
        <div>
          <h3 class="font-display text-2xl font-extrabold uppercase text-sapphire-950 group-hover:text-cyanbrand-600 transition">${escapeHtml(item.title)}</h3>
          <p class="text-xs sm:text-sm text-ink-700 mt-1.5 leading-relaxed">${escapeHtml(item.description)}</p>
        </div>
        <span class="text-[11px] font-extrabold text-cyanbrand-600 mt-4 inline-block">${item.mediaType === 'video' ? 'Assistir Vídeo' : 'Ampliar Foto'} &rarr;</span>
      </div>
    </button>
  `).join('');
}

function openLightbox(photoId) {
  const item = findInStore('photos', photoId);
  if (!item) return;
  byId('lbCat').textContent = mediaLabel(item);
  byId('lbTitle').textContent = item.title;
  byId('lbDesc').textContent = item.description || '';
  byId('lbMediaSlot').innerHTML = item.mediaType === 'video'
    ? `<div class="w-full aspect-video">${videoPlayerHtml(item.url, { autoplay: true })}</div>`
    : imageTag({ src: item.url, alt: item.title, className: 'max-h-[70vh] w-auto object-contain bg-white' });
  heroCarousel.stop();
  openModal('photoLightbox');
}

function closeLightbox() {
  byId('lbMediaSlot').innerHTML = '';
  closeModal('photoLightbox');
  heroCarousel.restart();
}

// ---------------------------------------------------------------- coach

function coachListHtml(items, itemClass, marker) {
  return (items || []).map((text) => `
    <li class="flex items-start gap-2.5 text-sm ${itemClass} leading-relaxed">${marker}<span>${escapeHtml(text)}</span></li>
  `).join('');
}

function renderPublicCoach() {
  const container = byId('coachPublicContainer');
  if (!container) return;
  const coach = appStore.content.coach;

  if (!coach || !coach.name) {
    container.innerHTML = '<div class="rounded-3xl bg-white/10 border border-white/15 p-8 text-center text-sm text-blue-50">O perfil da comissão técnica será publicado em breve.</div>';
    return;
  }

  const dotMarker = '<span class="w-2 h-2 rounded-full bg-cyanbrand-500 mt-2 shrink-0"></span>';
  const starMarker = '<svg class="w-4 h-4 text-trophy-400 mt-1 shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>';
  const fit = isTeamAsset(coach.photo) ? 'object-contain' : 'object-cover';

  container.innerHTML = `
    <div class="rounded-3xl bg-white/10 backdrop-blur-md border border-white/15 p-6 sm:p-10 shadow-2xl">
      <div class="grid lg:grid-cols-12 gap-8 items-start">
        <div class="lg:col-span-4 flex flex-col items-center text-center">
          <div class="w-56 h-64 sm:w-64 sm:h-72 rounded-3xl bg-white p-2 border-4 border-trophy-400 shadow-2xl overflow-hidden">
            ${imageTag({ src: coach.photo || APP_CONFIG.teamLogo, alt: coach.name, className: `w-full h-full ${fit} rounded-2xl` })}
          </div>
          <span class="mt-4 px-3.5 py-1 rounded-full bg-trophy-400 text-sapphire-950 text-xs font-extrabold uppercase tracking-wider">Comissão Técnica</span>
          <h3 class="font-display text-3xl sm:text-4xl font-extrabold uppercase text-white mt-2">${escapeHtml(coach.name)}</h3>
          <p class="text-xs sm:text-sm text-cyanbrand-100 font-semibold mt-1">${escapeHtml(coach.role)}</p>
        </div>
        <div class="lg:col-span-8 space-y-6">
          <div class="p-5 rounded-2xl bg-sapphire-950/50 border border-white/10">
            <h4 class="font-display text-2xl font-extrabold uppercase text-trophy-400 mb-2">Trajetória &amp; História</h4>
            <p class="text-sm sm:text-base text-blue-50 leading-relaxed whitespace-pre-line">${escapeHtml(coach.bio)}</p>
          </div>
          <div class="grid md:grid-cols-2 gap-5">
            <div class="p-5 rounded-2xl bg-sapphire-950/50 border border-white/10">
              <h4 class="font-display text-2xl font-extrabold uppercase text-cyanbrand-500 mb-3">Histórico Profissional</h4>
              <ul class="space-y-2.5">${coachListHtml(coach.history, 'text-blue-50', dotMarker)}</ul>
            </div>
            <div class="p-5 rounded-2xl bg-sapphire-950/50 border border-trophy-400/30">
              <h4 class="font-display text-2xl font-extrabold uppercase text-trophy-400 mb-3">Títulos &amp; Conquistas</h4>
              <ul class="space-y-2.5">${coachListHtml(coach.achievements, 'text-amber-50', starMarker)}</ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ---------------------------------------------------------------- events

function eventFeeTitle(type, financeMode) {
  if (financeMode !== 'Pago') return 'Modalidade Solidária';
  if (type === 'Torneio' || type === 'Copa') return 'Inscrição para Torneio/Copa';
  return 'Evento "Entrada"';
}

function eventFeeText(ev) {
  return ev.financeMode === 'Pago' ? (ev.feeValue || 'A consultar') : (ev.feeValue || 'Solidário');
}

function mapsHref(ev) {
  const custom = safeUrl(ev.mapsUrl, '');
  if (/^https?:/.test(custom)) return custom;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.location || 'Maracanaú Ceará')}`;
}

function sortedEvents() {
  return appStore.content.events.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
}

function filterEvents(category) {
  publicViewState.eventFilter = category || 'Todos';
  setFilterButtons(
    'evFilter', EVENT_FILTERS, publicViewState.eventFilter,
    'px-3.5 py-1.5 rounded-xl bg-sapphire-900 text-white text-[11px] font-extrabold uppercase cursor-pointer',
    'px-3.5 py-1.5 rounded-xl bg-white hover:bg-cyanbrand-50 border border-slate-200 text-ink-700 text-[11px] font-extrabold uppercase cursor-pointer'
  );
  renderPublicEvents();
}

function renderPublicEvents() {
  const grid = byId('publicEventsGrid');
  if (!grid) return;
  const filter = publicViewState.eventFilter;
  const events = sortedEvents().filter((ev) => filter === 'Todos' || ev.type === filter);

  if (!events.length) {
    grid.innerHTML = emptyState('Nenhum evento cadastrado nesta categoria no momento.', 'bg-white');
    return;
  }

  grid.innerHTML = events.map((ev) => {
    const isPaid = ev.financeMode === 'Pago';
    const modeBadge = isPaid ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-emerald-100 text-emerald-800 border border-emerald-300';
    return `
      <article onclick="openEventDetailsModal('${escapeHtml(ev.id)}')" title="Clique para ver todos os detalhes do evento" class="elevated-card rounded-2xl overflow-hidden flex flex-col justify-between cursor-pointer">
        <div>
          <div class="bg-sapphire-950 border-b border-slate-200 p-2 flex items-center justify-center">
            ${imageTag({ src: ev.bannerUrl || APP_CONFIG.teamLogo, alt: `Banner ${ev.title}`, className: 'w-full max-h-64 object-contain rounded-xl' })}
          </div>
          <div class="p-5 space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-1.5">
              <div class="flex items-center gap-1.5">
                <span class="px-2.5 py-0.5 rounded-full bg-sapphire-100 text-sapphire-900 text-[10px] font-extrabold uppercase">${escapeHtml(ev.type)}</span>
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${modeBadge}">${escapeHtml(ev.financeMode || 'Solidário')}</span>
              </div>
              <span class="text-[11px] font-extrabold text-sapphire-900">${escapeHtml(formatDateBR(ev.date))}${ev.time ? ` • ${escapeHtml(formatTimeBR(ev.time))}` : ''}</span>
            </div>
            <h3 class="font-display text-2xl font-extrabold uppercase text-sapphire-950 leading-tight">${escapeHtml(ev.title)}</h3>
            <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <span class="text-[10px] font-extrabold uppercase text-ink-500 block">${escapeHtml(eventFeeTitle(ev.type, ev.financeMode))}</span>
              <span class="font-extrabold text-sapphire-950">${escapeHtml(eventFeeText(ev))}</span>
            </div>
            <p class="text-xs font-semibold text-ink-700">${escapeHtml(ev.location || DEFAULT_LOCATION)}</p>
            <p class="text-xs text-ink-700 leading-relaxed line-clamp-2">${escapeHtml(ev.description)}</p>
            <span class="inline-block text-[11px] font-extrabold text-cyanbrand-600 uppercase tracking-wider">Clique para abrir todas as informações &rarr;</span>
          </div>
        </div>
        <div onclick="event.stopPropagation()" class="px-5 pb-5 pt-1">
          <a href="${escapeHtml(mapsHref(ev))}" target="_blank" rel="noopener noreferrer" class="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-sapphire-900 hover:bg-cyanbrand-600 text-white text-xs font-extrabold uppercase tracking-wider transition">
            <span>Ver Local no Google Maps</span>
          </a>
        </div>
      </article>
    `;
  }).join('');
}

function openEventDetailsModal(eventId) {
  const ev = findInStore('events', eventId);
  if (!ev) return;
  byId('edModalBadges').textContent = `${ev.type} • ${ev.financeMode || 'Solidário'}`;
  byId('edModalTitle').textContent = ev.title || '';
  setImageSource(byId('edModalBanner'), ev.bannerUrl || APP_CONFIG.teamLogo);
  byId('edModalDate').textContent = formatDateBR(ev.date);
  byId('edModalTime').textContent = formatTimeBR(ev.time);
  byId('edModalFeeLabel').textContent = eventFeeTitle(ev.type, ev.financeMode);
  byId('edModalFeeValue').textContent = eventFeeText(ev);
  byId('edModalLocation').textContent = ev.location || DEFAULT_LOCATION;
  byId('edModalDescBox').textContent = ev.description || 'Sem descrição adicional cadastrada.';

  const obsBox = byId('edModalObsBox');
  if (ev.observations) {
    obsBox.innerHTML = `<strong class="font-extrabold uppercase text-[11px] text-cyanbrand-600 block mb-1">Observações</strong>${escapeHtml(ev.observations)}`;
    toggleHidden(obsBox, false);
  } else {
    toggleHidden(obsBox, true);
  }

  byId('edModalMapsLink').href = mapsHref(ev);
  byId('edModalWaBtn').onclick = () => shareEventToWhatsapp(ev.id);
  byId('edModalIgBtn').onclick = () => shareEventToInstagram(ev.id);
  openModal('eventDetailsModal');
}

function closeEventDetailsModal() {
  closeModal('eventDetailsModal');
}

// ---------------------------------------------------------------- sponsors

function renderSponsors() {
  const masterContainer = byId('masterSponsorsContainer');
  const grid = byId('sponsorsGrid');
  if (!masterContainer || !grid) return;
  const { sponsors } = appStore.content;
  const masters = sponsors.filter((s) => s.tier === MASTER_TIER && !s.available);
  const others = sponsors.filter((s) => s.tier !== MASTER_TIER || s.available);

  masterContainer.innerHTML = masters.map((sp) => `
    <div class="rounded-3xl bg-white border-2 border-cyanbrand-600/30 shadow-xl shadow-cyanbrand-600/10 p-6 sm:p-10 relative overflow-hidden">
      <div class="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-cyanbrand-500 to-sapphire-800"></div>
      <div class="grid lg:grid-cols-12 gap-8 items-center">
        <div class="lg:col-span-5 flex flex-col items-center justify-center bg-white rounded-2xl p-6 border border-slate-100 shadow-inner">
          <span class="px-3 py-1 rounded-full bg-cyanbrand-100 text-cyanbrand-600 text-[10px] font-extrabold uppercase tracking-widest mb-4">Patrocinador Master Oficial</span>
          ${sponsorLinkWrap(sp, sponsorLogoHtml(sp, 'max-h-28 sm:max-h-32 w-auto object-contain', 'px-6 py-4 rounded-2xl bg-sapphire-50 border border-sapphire-100 font-display text-3xl font-extrabold uppercase text-sapphire-900 text-center'), 'inline-flex items-center justify-center p-1')}
          ${sponsorLinkBadge(sp, 'mt-4')}
        </div>
        <div class="lg:col-span-7 space-y-3 text-center lg:text-left">
          <div class="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-trophy-600"><span>Parceiro Oficial • Maracanaú Master Vôlei Masculino</span></div>
          <h3 class="font-display text-3xl sm:text-4xl font-extrabold uppercase text-sapphire-950">${escapeHtml(sp.nome)}</h3>
          <p class="text-sm sm:text-base text-ink-700 leading-relaxed">${escapeHtml(sp.descricao)}</p>
          ${(sp.tags || []).length ? `<div class="pt-2 flex flex-wrap justify-center lg:justify-start gap-2.5">${sp.tags.map((t) => `<span class="px-3 py-1 rounded-lg bg-slate-100 text-ink-700 text-xs font-bold">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
        </div>
      </div>
    </div>
  `).join('');

  grid.innerHTML = others.map((sp) => {
    if (sp.available) {
      return `
        <button type="button" onclick="openSponsorModal()" class="cursor-pointer rounded-2xl p-6 border-2 border-dashed border-trophy-500/60 bg-white hover:bg-trophy-50 hover:border-trophy-500 transition flex flex-col items-center justify-center text-center min-h-[215px] shadow-sm">
          <span class="w-12 h-12 rounded-2xl bg-trophy-100 text-trophy-600 flex items-center justify-center mb-3">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
          </span>
          <span class="text-[10px] font-extrabold uppercase tracking-widest text-trophy-600">${escapeHtml(sp.tier)}</span>
          <span class="font-display text-2xl font-extrabold uppercase text-sapphire-950 mt-1">${escapeHtml(sp.nome)}</span>
          <span class="text-xs text-ink-500 mt-1.5">${escapeHtml(sp.descricao)}</span>
        </button>
      `;
    }
    return `
      <div class="elevated-card rounded-2xl p-6 flex flex-col justify-between text-center min-h-[215px]">
        <div>
          <span class="inline-block px-3 py-1 rounded-full bg-sapphire-100 text-sapphire-800 text-[10px] font-extrabold uppercase tracking-wider">${escapeHtml(sp.tier)}</span>
          <div class="mt-4 mb-3 flex items-center justify-center h-20">
            ${sponsorLinkWrap(sp, sponsorLogoHtml(sp, 'max-h-20 max-w-full object-contain rounded-lg', 'px-4 py-2.5 rounded-xl bg-sapphire-50 border border-sapphire-100 font-display text-2xl font-extrabold uppercase tracking-wide text-sapphire-900'), 'inline-flex items-center justify-center h-20 p-1')}
          </div>
        </div>
        <div class="border-t border-slate-100 pt-3 space-y-2.5">
          <p class="text-xs text-ink-700 font-medium leading-relaxed">${escapeHtml(sp.descricao)}</p>
          ${sponsorLinkBadge(sp)}
        </div>
      </div>
    `;
  }).join('');
}

// ---------------------------------------------------------------- materials

function materialLink(material) {
  const driveId = extractDriveFileId(material.fileData);
  if (driveId) return `https://drive.google.com/uc?export=download&id=${driveId}`;
  return safeUrl(material.fileData, '');
}

function renderMaterials() {
  const grid = byId('materialsGrid');
  if (!grid) return;
  const { materials } = appStore.content;
  if (!materials.length) {
    grid.innerHTML = emptyState('Nenhum documento publicado no momento.');
    return;
  }
  grid.innerHTML = materials.map((mat) => {
    const href = materialLink(mat);
    const action = href
      ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" ${href.startsWith('http') ? '' : `download="${escapeHtml(mat.fileName || '')}"`} class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sapphire-800 hover:bg-cyanbrand-600 text-white font-extrabold text-xs uppercase tracking-wider transition shadow-sm">
          <svg class="w-4 h-4 text-trophy-400" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
          <span>Baixar</span>
        </a>`
      : '<span class="text-[11px] font-extrabold uppercase text-ink-500">Comunicado</span>';
    return `
      <div class="elevated-card rounded-2xl p-6 flex flex-col justify-between group">
        <div>
          <div class="flex items-center justify-between gap-2 mb-4">
            <span class="px-3 py-1 rounded-full bg-cyanbrand-100 text-cyanbrand-600 text-[11px] font-extrabold uppercase tracking-wider">${escapeHtml(mat.categoria)}</span>
            <span class="text-[11px] font-extrabold text-trophy-600">${escapeHtml(mat.formato)}</span>
          </div>
          <h3 class="font-display text-2xl font-extrabold uppercase text-sapphire-950 group-hover:text-cyanbrand-600 transition">${escapeHtml(mat.titulo)}</h3>
          <p class="text-sm text-ink-700 mt-2.5 leading-relaxed whitespace-pre-line">${escapeHtml(mat.descricao)}</p>
        </div>
        <div class="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
          <span class="text-xs font-semibold text-ink-500">${escapeHtml(formatDateBR(mat.data))}</span>
          ${action}
        </div>
      </div>
    `;
  }).join('');
}

// ---------------------------------------------------------------- PIX

function renderPixInfo() {
  const pix = appStore.content.pix || {};
  const keyField = byId('pixKeyField');
  if (keyField) {
    keyField.value = pix.key || '';
    keyField.placeholder = 'Chave PIX ainda não configurada pela tesouraria';
  }
  byId('displayMonthlyFee').textContent = pix.value || 'A definir';
  byId('displayPixBeneficiary').textContent = pix.holder || 'A definir';
  const payValue = byId('payValor');
  if (payValue && !payValue.value) payValue.value = pix.value || '';
}

function copyPixKey() {
  const key = (byId('pixKeyField').value || '').trim();
  if (!key) {
    showToast('A chave PIX ainda não foi configurada pela tesouraria.', 'error');
    return;
  }
  copyToClipboard(key)
    .then(() => {
      const alertEl = byId('pixCopyAlert');
      toggleHidden(alertEl, false);
      setTimeout(() => toggleHidden(alertEl, true), 3000);
    })
    .catch(() => showToast('Não foi possível copiar automaticamente. Selecione a chave e copie manualmente.', 'error'));
}

// ---------------------------------------------------------------- orchestration

function renderPublicContent() {
  heroCarousel.refresh();
  sponsorCarousel.refresh();
  renderPublicCoach();
  renderPublicEvents();
  renderPublicGallery();
  renderSponsors();
  renderMaterials();
  renderPixInfo();
  syncContactLinks();
}

async function loadPublicContent({ silent = false } = {}) {
  try {
    const data = await apiClient.get('public');
    PUBLIC_COLLECTIONS.forEach((key) => {
      appStore.content[key] = Array.isArray(data[key]) ? data[key] : [];
    });
    SINGLETON_ENTITIES.forEach((key) => {
      appStore.content[key] = data[key] || null;
    });
    appStore.status.publicLoadedAt = Date.now();
    appStore.status.publicLoadFailed = false;
    renderPublicContent();
    toggleHidden(byId('syncErrorBanner'), true);
  } catch (err) {
    appStore.status.publicLoadFailed = true;
    const banner = byId('syncErrorBanner');
    if (banner) {
      byId('syncErrorText').textContent = err.message;
      toggleHidden(banner, false);
    }
    if (!silent) showToast(err.message, 'error');
  }
}
