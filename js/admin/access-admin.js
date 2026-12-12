// ---------------------------------------------------------------- directors

function resetDirectorForm() {
  byId('editDirId').value = '';
  byId('dirMemberName').value = '';
  byId('dirMemberRoleKey').value = 'secretario';
  byId('dirMemberUser').value = '';
  byId('dirMemberPass').value = '';
  byId('dirMemberPass').placeholder = 'Mínimo de 6 caracteres';
  byId('dirFormTitle').textContent = 'Cadastrar Integrante da Diretoria';
  toggleHidden(byId('cancelEditDirBtn'), true);
}

function editDirectorAccount(id) {
  const director = findInStore('directors', id);
  if (!director) return;
  byId('editDirId').value = director.id;
  byId('dirMemberName').value = director.name || '';
  byId('dirMemberRoleKey').value = director.roleKey || 'secretario';
  byId('dirMemberUser').value = director.username || '';
  byId('dirMemberPass').value = '';
  byId('dirMemberPass').placeholder = 'Deixe em branco para manter a senha atual';
  byId('dirFormTitle').textContent = 'Editar Integrante';
  toggleHidden(byId('cancelEditDirBtn'), false);
  byId('dirMemberName').focus();
}

async function saveDirectorAccount(button) {
  const editId = byId('editDirId').value;
  const director = {
    id: editId || undefined,
    name: byId('dirMemberName').value.trim(),
    roleKey: byId('dirMemberRoleKey').value,
    username: byId('dirMemberUser').value.trim().toLowerCase(),
    password: byId('dirMemberPass').value
  };
  if (!director.name || !director.username) {
    showToast('Preencha nome e login do integrante.', 'error');
    return;
  }
  if (!/^[a-z0-9._-]{3,}$/.test(director.username)) {
    showToast('O login deve ter pelo menos 3 caracteres, sem espaços (letras, números, ponto, hífen).', 'error');
    return;
  }
  if ((!editId || director.password) && director.password.length < 6) {
    showToast('A senha deve ter pelo menos 6 caracteres.', 'error');
    return;
  }
  if (!director.password) delete director.password;

  const saved = await runWithButton(button, () => adminSave('directors', director), { successMessage: editId ? 'Integrante atualizado.' : 'Acesso criado.' });
  if (saved) {
    resetDirectorForm();
    renderAdminDirectors();
  }
}

function deleteDirectorAccount(id, button) {
  const director = findInStore('directors', id);
  if (!director) return;
  confirmAndRemove('directors', id, `Remover o acesso de ${director.name}?`, button, renderAdminDirectors, 'Acesso removido.');
}

function renderAdminDirectors() {
  const { directors } = appStore.admin;
  const me = currentUser();
  byId('adminDirectorsList').innerHTML = directors.length ? directors.map((d) => adminListItem(`
      <div class="min-w-0">
        <span class="text-[10px] font-extrabold uppercase text-cyanbrand-600">${escapeHtml(d.role)}</span>
        <p class="font-bold text-sm text-sapphire-950">${escapeHtml(d.name)}${me && String(me.id) === String(d.id) ? ' <span class="text-[10px] text-ink-500">(você)</span>' : ''}</p>
        <p class="text-xs text-ink-700 font-mono mt-0.5">Login: <strong>${escapeHtml(d.username)}</strong></p>
      </div>
    `, listButton('Editar', 'editDirectorAccount', d.id) + (me && String(me.id) === String(d.id) ? '' : listButton('Remover', 'deleteDirectorAccount', d.id, 'danger')))).join('')
    : emptyListMessage('Nenhum integrante cadastrado.');
}

// ---------------------------------------------------------------- site settings

function renderSettingsForm() {
  const settings = appStore.content.settings || {};
  byId('cfgAdminWhatsapp').value = settings.whatsapp || '';
  byId('cfgContactEmail').value = settings.contactEmail || APP_CONFIG.defaultContact.email;
  byId('cfgInstagramUrl').value = settings.instagramUrl || APP_CONFIG.defaultContact.instagramUrl;
}

async function saveIntegrationConfig(button) {
  const settings = {
    whatsapp: digitsOnly(byId('cfgAdminWhatsapp').value),
    contactEmail: byId('cfgContactEmail').value.trim(),
    instagramUrl: byId('cfgInstagramUrl').value.trim()
  };
  if (settings.whatsapp && (settings.whatsapp.length < 12 || settings.whatsapp.length > 13)) {
    showToast('Informe o WhatsApp com DDI 55 + DDD + número (12 ou 13 dígitos).', 'error');
    return;
  }
  if (!isValidEmail(settings.contactEmail)) {
    showToast('Informe um e-mail válido.', 'error');
    return;
  }
  if (!/^https:\/\/(www\.)?instagram\.com\//i.test(settings.instagramUrl)) {
    showToast('O link do Instagram deve começar com https://www.instagram.com/', 'error');
    return;
  }

  const saved = await runWithButton(button, () => adminSave('settings', settings), { successMessage: 'Canais de contato atualizados no site.' });
  if (saved) {
    renderSettingsForm();
    syncContactLinks();
  }
}

// ---------------------------------------------------------------- PIX

function renderPixForm() {
  const pix = appStore.content.pix || {};
  byId('cfgPixKey').value = pix.key || '';
  byId('cfgPixValue').value = pix.value || '';
  byId('cfgPixHolder').value = pix.holder || '';
}

async function savePixConfig(button) {
  const pix = {
    key: byId('cfgPixKey').value.trim(),
    value: byId('cfgPixValue').value.trim(),
    holder: byId('cfgPixHolder').value.trim()
  };
  if (!pix.key || !pix.value || !pix.holder) {
    showToast('Preencha chave PIX, valor da mensalidade e favorecido.', 'error');
    return;
  }
  if (parseCurrency(pix.value) > 0 && !/R\$/.test(pix.value)) pix.value = formatCurrency(pix.value);

  const saved = await runWithButton(button, () => adminSave('pix', pix), { successMessage: 'Dados de cobrança PIX atualizados no site.' });
  if (saved) {
    renderPixForm();
    byId('payValor').value = '';
    renderPixInfo();
  }
}
