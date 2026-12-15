const SPONSOR_SLOT_TIER = 'SEJA PARCEIRO';

const pendingUploads = {
  photos: [],
  video: null,
  coachPhoto: null,
  sponsorLogo: null,
  eventBanner: null
};

function adminListItem(content, actions) {
  return `
    <div class="p-3 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">${content}</div>
      <div class="flex items-center gap-1.5 shrink-0">${actions}</div>
    </div>
  `;
}

function listButton(label, handler, id, tone = 'primary') {
  const tones = {
    primary: 'bg-sapphire-800 hover:bg-cyanbrand-600 text-white',
    neutral: 'bg-slate-100 hover:bg-trophy-100 text-sapphire-900',
    warning: 'bg-amber-100 hover:bg-amber-200 text-amber-900',
    danger: 'bg-red-600 hover:bg-red-700 text-white'
  };
  return `<button type="button" onclick="${handler}('${escapeHtml(id)}', this)" class="px-2.5 py-1.5 rounded-lg ${tones[tone]} text-[11px] font-bold cursor-pointer">${label}</button>`;
}

function emptyListMessage(message) {
  return `<div class="p-4 rounded-xl bg-white border border-slate-200 text-xs text-ink-500">${escapeHtml(message)}</div>`;
}

async function confirmAndRemove(entity, id, question, button, afterRemove, successMessage) {
  if (!confirmAction(question)) return;
  await runWithButton(button, async () => {
    await adminRemove(entity, id);
    afterRemove();
  }, { busyLabel: '...', successMessage });
}

// ---------------------------------------------------------------- photos & videos

function toggleMediaInputMode() {
  const isVideo = byId('mediaTypeInput').value === 'video';
  toggleHidden(byId('imageUploadFields'), isVideo);
  toggleHidden(byId('videoUploadFields'), !isVideo);
  if (isVideo) {
    byId('photoCatInput').value = 'Vídeos';
    toggleHidden(byId('photoPreviewBox'), true);
  }
}

async function previewGalleryUpload(input) {
  const files = Array.from(input.files || []);
  const box = byId('photoPreviewBox');
  const mainImg = byId('photoPreviewImg');
  const grid = byId('photoMultiPreviewGrid');
  pendingUploads.photos = [];
  grid.innerHTML = '';
  if (!files.length) return;

  try {
    pendingUploads.photos = await Promise.all(files.map(async (file) => ({ name: file.name, dataUrl: await compressImage(file, 1600, 0.82) })));
  } catch (err) {
    input.value = '';
    showToast(err.message, 'error');
    return;
  }

  toggleHidden(box, false);
  if (pendingUploads.photos.length === 1) {
    toggleHidden(grid, true);
    toggleHidden(mainImg, false);
    mainImg.src = pendingUploads.photos[0].dataUrl;
    return;
  }
  toggleHidden(mainImg, true);
  toggleHidden(grid, false);
  grid.innerHTML = pendingUploads.photos.map((photo) => `<img src="${photo.dataUrl}" alt="${escapeHtml(photo.name)}" class="w-full h-12 object-cover rounded border border-slate-200" />`).join('');
}

async function previewVideoUpload(input) {
  const file = input.files && input.files[0];
  pendingUploads.video = null;
  if (!file) return;
  try {
    assertFileSize(file);
    pendingUploads.video = { name: file.name, dataUrl: await readFileAsDataUrl(file) };
  } catch (err) {
    input.value = '';
    showToast(`${err.message} Para vídeos maiores, publique no YouTube e cole o link.`, 'error');
  }
}

function resetPhotoForm() {
  byId('editPhotoId').value = '';
  byId('mediaTypeInput').value = 'image';
  toggleMediaInputMode();
  byId('photoTitleInput').value = '';
  byId('photoCatInput').value = 'Treinos & Rachas';
  byId('photoDescInput').value = '';
  byId('photoFileInput').value = '';
  byId('videoFileInput').value = '';
  byId('photoUrlInput').value = '';
  byId('photoInHeroInput').checked = true;
  byId('photoFormTitle').textContent = 'Adicionar Foto ou Vídeo';
  byId('savePhotoBtn').textContent = 'Salvar na Galeria e Home';
  toggleHidden(byId('cancelEditPhotoBtn'), true);
  toggleHidden(byId('photoPreviewBox'), true);
  toggleHidden(byId('photoPreviewImg'), false);
  toggleHidden(byId('photoMultiPreviewGrid'), true);
  byId('photoMultiPreviewGrid').innerHTML = '';
  pendingUploads.photos = [];
  pendingUploads.video = null;
}

function editPhoto(id) {
  const photo = findInStore('photos', id);
  if (!photo) return;
  resetPhotoForm();
  byId('editPhotoId').value = photo.id;
  byId('mediaTypeInput').value = photo.mediaType || 'image';
  toggleMediaInputMode();
  byId('photoTitleInput').value = photo.title || '';
  byId('photoCatInput').value = photo.category || 'Treinos & Rachas';
  byId('photoDescInput').value = photo.description || '';
  byId('photoUrlInput').value = photo.url || '';
  byId('photoInHeroInput').checked = !!photo.inHero;
  byId('photoFormTitle').textContent = 'Editar Item Existente';
  byId('savePhotoBtn').textContent = 'Atualizar Mídia';
  toggleHidden(byId('cancelEditPhotoBtn'), false);
  if (photo.mediaType !== 'video') {
    setImageSource(byId('photoPreviewImg'), photo.url);
    toggleHidden(byId('photoPreviewBox'), false);
  }
  byId('photoTitleInput').focus();
}

function afterPhotosChanged() {
  renderAdminPhotos();
  heroCarousel.refresh();
  renderPublicGallery();
}

async function savePhotoEntry(button) {
  const editId = byId('editPhotoId').value;
  const mediaType = byId('mediaTypeInput').value;
  const base = {
    mediaType,
    title: byId('photoTitleInput').value.trim(),
    category: byId('photoCatInput').value,
    description: byId('photoDescInput').value.trim(),
    inHero: byId('photoInHeroInput').checked
  };
  const typedUrl = byId('photoUrlInput').value.trim();
  if (!base.title) {
    showToast('Informe o título da mídia.', 'error');
    return;
  }

  const uploads = mediaType === 'video'
    ? (pendingUploads.video ? [pendingUploads.video] : [])
    : pendingUploads.photos;
  if (!uploads.length && !typedUrl) {
    showToast('Selecione um arquivo ou cole um link.', 'error');
    return;
  }
  if (typedUrl && !/^https?:\/\//i.test(typedUrl) && !uploads.length) {
    showToast('O link precisa começar com https://', 'error');
    return;
  }

  const saved = await runWithButton(button, async () => {
    if (editId || uploads.length <= 1) {
      await adminSave('photos', Object.assign({ id: editId || undefined, url: uploads[0] ? uploads[0].dataUrl : typedUrl }, base));
      return 1;
    }
    // Large batches are sent one file per request to stay under Apps Script's payload and execution limits.
    for (let i = 0; i < uploads.length; i += 1) {
      setButtonBusy(button, true, `Enviando ${i + 1} de ${uploads.length}...`);
      await adminSave('photos', Object.assign({}, base, { title: `${base.title} (${i + 1}/${uploads.length})`, url: uploads[i].dataUrl }));
    }
    return uploads.length;
  }, { busyLabel: 'Enviando...' });

  if (saved) {
    showToast(saved > 1 ? `${saved} fotos publicadas.` : 'Mídia salva no site.', 'success');
    resetPhotoForm();
  }
  afterPhotosChanged();
}

async function togglePhotoHero(id, button) {
  const photo = findInStore('photos', id);
  if (!photo) return;
  await runWithButton(button, async () => {
    await adminSave('photos', { id, inHero: !photo.inHero });
    afterPhotosChanged();
  }, { busyLabel: '...' });
}

function deletePhoto(id, button) {
  const photo = findInStore('photos', id);
  if (!photo) return;
  confirmAndRemove('photos', id, `Excluir "${photo.title}" da galeria?`, button, afterPhotosChanged, 'Mídia excluída.');
}

function renderAdminPhotos() {
  const { photos } = appStore.content;
  byId('countFotos').textContent = photos.length;
  byId('adminPhotosList').innerHTML = photos.length ? photos.map((p) => adminListItem(`
      ${p.mediaType === 'video'
        ? '<div class="w-16 h-12 rounded-lg bg-sapphire-900 text-trophy-400 flex items-center justify-center font-extrabold text-[10px] uppercase shrink-0">VÍDEO</div>'
        : imageTag({ src: p.url, alt: p.title, className: 'w-16 h-12 rounded-lg object-cover border border-slate-200 shrink-0' })}
      <div class="min-w-0">
        <div class="flex items-center gap-1.5">
          <span class="text-[10px] font-extrabold uppercase text-cyanbrand-600">${escapeHtml(p.category)}</span>
          ${p.inHero ? '<span class="px-2 py-0.5 rounded bg-trophy-100 text-trophy-600 text-[9px] font-extrabold uppercase">Home</span>' : ''}
        </div>
        <p class="font-bold text-sm text-sapphire-950 truncate">${escapeHtml(p.title)}</p>
      </div>
    `, [
      listButton(p.inHero ? 'Tirar da Home' : 'Pôr na Home', 'togglePhotoHero', p.id, 'neutral'),
      listButton('Editar', 'editPhoto', p.id),
      listButton('Excluir', 'deletePhoto', p.id, 'danger')
    ].join(''))).join('') : emptyListMessage('Nenhuma foto ou vídeo publicado ainda.');
}

// ---------------------------------------------------------------- coach

function renderCoachForm() {
  const coach = appStore.content.coach || {};
  byId('coachNameInput').value = coach.name || '';
  byId('coachRoleInput').value = coach.role || '';
  byId('coachBioInput').value = coach.bio || '';
  byId('coachHistoryInput').value = (coach.history || []).join('\n');
  byId('coachAchievementsInput').value = (coach.achievements || []).join('\n');
  byId('coachPhotoFile').value = '';
  setImageSource(byId('coachAdminPreviewImg'), coach.photo || APP_CONFIG.teamLogo);
  pendingUploads.coachPhoto = null;
}

async function previewCoachPhoto(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  try {
    pendingUploads.coachPhoto = await compressImage(file, 900, 0.85);
    byId('coachAdminPreviewImg').src = pendingUploads.coachPhoto;
  } catch (err) {
    input.value = '';
    showToast(err.message, 'error');
  }
}

async function saveCoachProfile(button) {
  const coach = {
    name: byId('coachNameInput').value.trim(),
    role: byId('coachRoleInput').value.trim() || 'Treinador Principal',
    bio: byId('coachBioInput').value.trim(),
    history: splitLines(byId('coachHistoryInput').value),
    achievements: splitLines(byId('coachAchievementsInput').value)
  };
  if (!coach.name || !coach.bio) {
    showToast('Preencha o nome e a trajetória do treinador.', 'error');
    return;
  }
  if (pendingUploads.coachPhoto) coach.photo = pendingUploads.coachPhoto;

  const saved = await runWithButton(button, () => adminSave('coach', coach), { successMessage: 'Perfil do treinador atualizado no site.' });
  if (saved) {
    renderCoachForm();
    renderPublicCoach();
  }
}

// ---------------------------------------------------------------- sponsors

function afterSponsorsChanged() {
  renderAdminSponsors();
  renderSponsors();
  sponsorCarousel.refresh();
}

async function previewSponsorLogo(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  try {
    pendingUploads.sponsorLogo = await compressImage(file, 800, 0.9);
    byId('spLogoPreviewImg').src = pendingUploads.sponsorLogo;
    toggleHidden(byId('spLogoPreviewBox'), false);
  } catch (err) {
    input.value = '';
    showToast(err.message, 'error');
  }
}

function selectedSponsorLinkType() {
  const checked = document.querySelector('input[name="spLinkType"]:checked');
  return checked ? checked.value : '';
}

function setSponsorLinkType(type) {
  document.querySelectorAll('input[name="spLinkType"]').forEach((input) => {
    input.checked = input.value === (type || '');
  });
  onSponsorLinkTypeChange();
}

function onSponsorLinkTypeChange() {
  const type = selectedSponsorLinkType();
  const config = SPONSOR_LINK_TYPES[type];
  toggleHidden(byId('spLinkFieldBox'), !config);
  if (config) {
    byId('newSpLink').placeholder = config.placeholder;
    byId('spLinkHelp').textContent = config.help;
    byId('newSpLink').focus();
  }
  updateSponsorLinkPreview();
}

function updateSponsorLinkPreview() {
  const status = byId('spLinkStatus');
  const type = selectedSponsorLinkType();
  const raw = byId('newSpLink').value.trim();
  if (!type || !raw) {
    status.innerHTML = '';
    return;
  }
  const url = buildSponsorUrl(type, raw);
  status.innerHTML = url
    ? `<span class="text-emerald-700">✓ Link pronto.</span> <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="text-cyanbrand-600 underline">Testar link</a>`
    : '<span class="text-red-600">Confira o que foi digitado: o link ainda não é válido.</span>';
}

function resetSponsorForm() {
  byId('editSpId').value = '';
  byId('newSpName').value = '';
  byId('newSpTier').value = 'PATROCINADOR MASTER';
  byId('newSpDesc').value = '';
  byId('newSpLogo').value = '';
  byId('newSpLink').value = '';
  setSponsorLinkType('');
  byId('spFormTitle').textContent = 'Cadastrar Empresa & Logo';
  byId('saveSpBtn').textContent = 'Salvar Patrocinador no Site';
  toggleHidden(byId('cancelEditSpBtn'), true);
  toggleHidden(byId('spLogoPreviewBox'), true);
  pendingUploads.sponsorLogo = null;
}

function editSponsor(id) {
  const sponsor = findInStore('sponsors', id);
  if (!sponsor) return;
  resetSponsorForm();
  byId('editSpId').value = sponsor.id;
  byId('newSpName').value = sponsor.nome || '';
  byId('newSpTier').value = sponsor.available ? SPONSOR_SLOT_TIER : sponsor.tier;
  byId('newSpDesc').value = sponsor.descricao || '';
  byId('newSpLink').value = sponsor.link || '';
  setSponsorLinkType(SPONSOR_LINK_TYPES[sponsor.linkTipo] ? sponsor.linkTipo : '');
  byId('spFormTitle').textContent = 'Editar Empresa / Trocar Logo';
  byId('saveSpBtn').textContent = 'Atualizar Empresa e Logo';
  toggleHidden(byId('cancelEditSpBtn'), false);
  if (sponsor.logo) {
    setImageSource(byId('spLogoPreviewImg'), sponsor.logo);
    toggleHidden(byId('spLogoPreviewBox'), false);
  }
  byId('newSpName').focus();
}

async function saveSponsorEntry(button) {
  const tier = byId('newSpTier').value;
  const sponsor = {
    id: byId('editSpId').value || undefined,
    nome: byId('newSpName').value.trim(),
    tier,
    descricao: byId('newSpDesc').value.trim(),
    available: tier === SPONSOR_SLOT_TIER,
    linkTipo: selectedSponsorLinkType(),
    link: byId('newSpLink').value.trim()
  };
  if (!sponsor.nome || !sponsor.descricao) {
    showToast('Informe o nome e a descrição.', 'error');
    return;
  }
  if (!sponsor.linkTipo) sponsor.link = '';
  if (sponsor.linkTipo === 'whatsapp') sponsor.link = sponsor.link.replace(/\D/g, '');
  sponsor.link = sponsor.link.replace(/^[=+]+/, '');
  if (sponsor.linkTipo && !buildSponsorUrl(sponsor.linkTipo, sponsor.link)) {
    showToast(`Confira o ${SPONSOR_LINK_TYPES[sponsor.linkTipo].label} informado: o link não é válido.`, 'error');
    byId('newSpLink').focus();
    return;
  }
  if (pendingUploads.sponsorLogo) sponsor.logo = pendingUploads.sponsorLogo;

  const saved = await runWithButton(button, () => adminSave('sponsors', sponsor), { successMessage: 'Patrocinador salvo no site.' });
  if (saved) {
    if (sponsor.linkTipo && String(saved.link == null ? '' : saved.link) !== sponsor.link) {
      showToast('A empresa foi salva, mas a planilha não guardou o link. Inclua as colunas linkTipo e link no Apps Script (veja LEIA-ME).', 'error');
    }
    resetSponsorForm();
    afterSponsorsChanged();
  }
}

function deleteSponsor(id, button) {
  const sponsor = findInStore('sponsors', id);
  if (!sponsor) return;
  confirmAndRemove('sponsors', id, `Excluir "${sponsor.nome}" da área de patrocinadores?`, button, afterSponsorsChanged, 'Patrocinador excluído.');
}

function renderAdminSponsors() {
  const { sponsors } = appStore.content;
  byId('adminSponsorsList').innerHTML = sponsors.length ? sponsors.map((s) => adminListItem(`
      <div class="w-16 h-12 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center p-1 shrink-0 overflow-hidden">
        ${s.logo ? imageTag({ src: s.logo, alt: s.nome, className: 'max-h-full max-w-full object-contain', hideOnError: true }) : '<span class="text-[9px] font-bold text-slate-400 uppercase text-center leading-tight">Sem Logo</span>'}
      </div>
      <div class="min-w-0">
        <span class="text-[10px] font-extrabold uppercase text-trophy-600">${escapeHtml(s.available ? 'Cota disponível' : s.tier)}</span>
        <p class="font-bold text-sm text-sapphire-950 truncate">${escapeHtml(s.nome)}</p>
        ${sponsorLinkUrl(s) ? `<p class="text-[11px] font-bold text-cyanbrand-600 truncate">Clique abre: ${escapeHtml(SPONSOR_LINK_TYPES[s.linkTipo].label)} • ${escapeHtml(s.link)}</p>` : (s.available ? '' : '<p class="text-[11px] text-ink-500">Sem link no clique da logo</p>')}
      </div>
    `, listButton('Trocar Logo / Editar', 'editSponsor', s.id) + listButton('Excluir', 'deleteSponsor', s.id, 'danger'))).join('')
    : emptyListMessage('Nenhum patrocinador cadastrado ainda.');
}

// ---------------------------------------------------------------- materials

async function publishNewMaterial(button) {
  const fileInput = byId('newMatFile');
  const file = fileInput.files[0];
  const material = {
    titulo: byId('newMatTitle').value.trim(),
    categoria: byId('newMatCat').value,
    descricao: byId('newMatDesc').value.trim(),
    formato: file ? fileExtension(file.name) : 'COMUNICADO',
    data: todayIso()
  };
  if (!material.titulo || !material.descricao) {
    showToast('Preencha o título e a descrição do documento.', 'error');
    return;
  }

  const saved = await runWithButton(button, async () => {
    if (file) {
      assertFileSize(file);
      material.fileName = file.name;
      material.fileData = await readFileAsDataUrl(file);
    }
    return adminSave('materials', material);
  }, { busyLabel: 'Publicando...', successMessage: 'Documento publicado.' });

  if (saved) {
    byId('newMatTitle').value = '';
    byId('newMatDesc').value = '';
    fileInput.value = '';
    renderAdminMaterials();
    renderMaterials();
  }
}

function deleteMaterial(id, button) {
  const material = findInStore('materials', id);
  if (!material) return;
  confirmAndRemove('materials', id, `Remover "${material.titulo}" do repositório?`, button, () => {
    renderAdminMaterials();
    renderMaterials();
  }, 'Documento removido.');
}

function renderAdminMaterials() {
  const { materials } = appStore.content;
  byId('adminMaterialsList').innerHTML = materials.length ? materials.map((m) => adminListItem(`
      <div class="min-w-0">
        <span class="text-[10px] font-extrabold uppercase text-cyanbrand-600">${escapeHtml(m.categoria)}</span>
        <p class="font-bold text-sm text-sapphire-950 truncate">${escapeHtml(m.titulo)}</p>
      </div>
    `, listButton('Remover', 'deleteMaterial', m.id, 'danger'))).join('')
    : emptyListMessage('Nenhum documento publicado ainda.');
}

// ---------------------------------------------------------------- events

function toggleEventFeeLabels() {
  const type = byId('eventTypeInput').value;
  const mode = byId('eventFinanceModeInput').value;
  const isPaid = mode === 'Pago';
  toggleHidden(byId('eventPaidFeeBox'), !isPaid);
  if (isPaid) byId('eventFeeLabel').textContent = `${eventFeeTitle(type, mode)} (R$) *`;
}

async function previewEventBannerUpload(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  try {
    pendingUploads.eventBanner = await compressImage(file, 1600, 0.85);
    byId('eventBannerPreviewImg').src = pendingUploads.eventBanner;
    toggleHidden(byId('eventBannerPreviewBox'), false);
  } catch (err) {
    input.value = '';
    showToast(err.message, 'error');
  }
}

const EVENT_FIELD_INPUTS = {
  type: 'eventTypeInput',
  financeMode: 'eventFinanceModeInput',
  feeValue: 'eventFeeInput',
  title: 'eventTitleInput',
  date: 'eventDateInput',
  time: 'eventTimeInput',
  location: 'eventLocationInput',
  mapsUrl: 'eventMapsUrlInput',
  bannerUrl: 'eventBannerUrlInput',
  description: 'eventDescInput',
  observations: 'eventObsInput'
};

function resetEventForm() {
  Object.values(EVENT_FIELD_INPUTS).forEach((inputId) => { byId(inputId).value = ''; });
  byId('eventTypeInput').value = 'Torneio';
  byId('eventFinanceModeInput').value = 'Solidário';
  byId('editEventId').value = '';
  byId('eventBannerFileInput').value = '';
  byId('eventFormTitle').textContent = 'Cadastrar Evento / Torneio';
  toggleHidden(byId('cancelEditEventBtn'), true);
  toggleHidden(byId('eventBannerPreviewBox'), true);
  pendingUploads.eventBanner = null;
  toggleEventFeeLabels();
}

function editEventEntry(id) {
  const ev = findInStore('events', id);
  if (!ev) return;
  resetEventForm();
  Object.entries(EVENT_FIELD_INPUTS).forEach(([field, inputId]) => { byId(inputId).value = ev[field] || ''; });
  byId('eventTypeInput').value = ev.type || 'Torneio';
  byId('eventFinanceModeInput').value = ev.financeMode || 'Solidário';
  byId('eventTimeInput').value = ev.time ? formatTimeBR(ev.time) : '';
  byId('editEventId').value = ev.id;
  byId('eventFormTitle').textContent = 'Editar Evento / Torneio';
  toggleHidden(byId('cancelEditEventBtn'), false);
  if (ev.bannerUrl) {
    setImageSource(byId('eventBannerPreviewImg'), ev.bannerUrl);
    toggleHidden(byId('eventBannerPreviewBox'), false);
  }
  toggleEventFeeLabels();
  byId('eventTitleInput').focus();
}

async function saveEventEntry(button) {
  const ev = { id: byId('editEventId').value || undefined };
  Object.entries(EVENT_FIELD_INPUTS).forEach(([field, inputId]) => { ev[field] = byId(inputId).value.trim(); });
  ev.feeLabel = eventFeeTitle(ev.type, ev.financeMode);
  if (ev.financeMode !== 'Pago') ev.feeValue = '';
  if (pendingUploads.eventBanner) ev.bannerUrl = pendingUploads.eventBanner;

  if (!ev.title || !ev.date || !ev.location) {
    showToast('Preencha título, data e local do evento.', 'error');
    return;
  }
  if (ev.financeMode === 'Pago' && !ev.feeValue) {
    showToast('Informe o valor de inscrição ou entrada.', 'error');
    return;
  }
  if (ev.mapsUrl && !/^https?:\/\//i.test(ev.mapsUrl)) {
    showToast('O link do Google Maps precisa começar com https://', 'error');
    return;
  }

  const saved = await runWithButton(button, () => adminSave('events', ev), { successMessage: 'Evento salvo no site.' });
  if (saved) {
    resetEventForm();
    renderAdminEvents();
    renderPublicEvents();
  }
}

function deleteEventEntry(id, button) {
  const ev = findInStore('events', id);
  if (!ev) return;
  confirmAndRemove('events', id, `Excluir o evento "${ev.title}"?`, button, () => {
    renderAdminEvents();
    renderPublicEvents();
  }, 'Evento excluído.');
}

function renderAdminEvents() {
  const events = sortedEvents();
  byId('countEventos').textContent = events.length;
  byId('adminEventsList').innerHTML = events.length ? events.map((ev) => {
    const isPaid = ev.financeMode === 'Pago';
    return adminListItem(`
      <div class="space-y-0.5 min-w-0">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="px-2 py-0.5 rounded bg-sapphire-100 text-sapphire-900 text-[10px] font-extrabold uppercase">${escapeHtml(ev.type)}</span>
          <span class="px-2 py-0.5 rounded ${isPaid ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-800'} text-[10px] font-extrabold uppercase">${escapeHtml(ev.financeMode || 'Solidário')}</span>
          <span class="text-[11px] font-bold text-ink-500">${escapeHtml(formatDateBR(ev.date))}${ev.time ? ` às ${escapeHtml(formatTimeBR(ev.time))}` : ''}</span>
        </div>
        <p class="font-extrabold text-xs text-sapphire-950 truncate">${escapeHtml(ev.title)}</p>
        <p class="text-[11px] font-bold text-cyanbrand-600">${escapeHtml(isPaid ? `${eventFeeTitle(ev.type, ev.financeMode)}: ${ev.feeValue}` : 'Evento Solidário')}</p>
        <p class="text-[11px] text-ink-500 truncate">${escapeHtml(ev.location)}</p>
      </div>
    `, listButton('Editar', 'editEventEntry', ev.id, 'warning') + listButton('Excluir', 'deleteEventEntry', ev.id, 'danger'));
  }).join('') : emptyListMessage('Nenhum evento cadastrado ainda.');
}
