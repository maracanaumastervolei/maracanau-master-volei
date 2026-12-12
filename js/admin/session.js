const ADMIN_TAB_NAMES = ['atletas', 'tesouraria', 'eventos', 'fotos', 'treinador', 'patrocinadores', 'arquivos', 'diretoria', 'integracoes'];
const TAB_BUTTON_ACTIVE = 'px-3.5 py-2 rounded-xl bg-sapphire-800 text-white text-xs font-extrabold uppercase shadow-sm cursor-pointer';
const TAB_BUTTON_IDLE = 'px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-ink-700 hover:text-cyanbrand-600 text-xs font-extrabold uppercase cursor-pointer';
const DEFAULT_ADMIN_BADGE = 'Acesso individualizado por perfil • Maracanaú Master';

const adminViewState = {
  requestedTab: null,
  activeTab: null
};

function currentUser() {
  return appStore.session.user;
}

function allowedTabs() {
  const user = currentUser();
  return user && user.permissions ? user.permissions.tabs || [] : [];
}

function canDeleteAthletes() {
  const user = currentUser();
  return !!(user && user.permissions && user.permissions.canDeleteAthletes);
}

function persistSession() {
  const { token, user } = appStore.session;
  try {
    if (token) sessionStorage.setItem(APP_CONFIG.sessionStorageKey, JSON.stringify({ token, user }));
    else sessionStorage.removeItem(APP_CONFIG.sessionStorageKey);
  } catch (err) {
    // Private browsing can block sessionStorage; the session then lasts only while the page is open.
  }
}

function readPersistedSession() {
  try {
    const raw = sessionStorage.getItem(APP_CONFIG.sessionStorageKey);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function clearSession() {
  appStore.session.token = '';
  appStore.session.user = null;
  appStore.admin = { athletes: [], payments: [], expenses: [], directors: [] };
  persistSession();
}

async function adminCall(action, payload = {}) {
  try {
    return await apiClient.post(action, Object.assign({ token: appStore.session.token }, payload));
  } catch (err) {
    if (err.code === 'SESSION_EXPIRED') {
      clearSession();
      showLoginView();
    }
    throw err;
  }
}

function openAdminModal(desiredTab = null) {
  adminViewState.requestedTab = desiredTab;
  openModal('adminModal');
  if (currentUser()) {
    showDashboard(desiredTab);
  } else {
    showLoginView();
    setTimeout(() => byId('adminUserInput').focus(), 50);
  }
}

function closeAdminModal() {
  closeModal('adminModal');
  closeChangeOwnPasswordBox();
}

function showLoginView() {
  toggleHidden(byId('adminDashboardView'), true);
  toggleHidden(byId('adminLoginView'), false);
  toggleHidden(byId('logoutAdminBtn'), true);
  toggleHidden(byId('changeOwnPassBtn'), true);
  toggleHidden(byId('ownPasswordBox'), true);
  byId('adminPassInput').value = '';
  byId('adminLoggedBadge').textContent = DEFAULT_ADMIN_BADGE;
  byId('headerAdminLabel').textContent = 'Área da Diretoria';
}

function showDashboard(desiredTab) {
  const user = currentUser();
  toggleHidden(byId('adminLoginView'), true);
  toggleHidden(byId('adminDashboardView'), false);
  toggleHidden(byId('logoutAdminBtn'), false);
  toggleHidden(byId('changeOwnPassBtn'), false);
  toggleHidden(byId('adminLoginError'), true);
  byId('adminLoggedBadge').textContent = `Conectado: ${user.name} • Perfil: ${user.role}`;
  byId('headerAdminLabel').textContent = user.role;
  applyTabPermissions();
  renderAdminPanels();
  const tabs = allowedTabs();
  switchAdminTab(desiredTab && tabs.includes(desiredTab) ? desiredTab : (adminViewState.activeTab && tabs.includes(adminViewState.activeTab) ? adminViewState.activeTab : tabs[0]));
}

function applyTabPermissions() {
  const tabs = allowedTabs();
  ADMIN_TAB_NAMES.forEach((tab) => {
    toggleHidden(byId(`tabBtn-${tab}`), !tabs.includes(tab));
    if (!tabs.includes(tab)) toggleHidden(byId(`adminTab-${tab}`), true);
  });
}

function switchAdminTab(tabName) {
  if (!allowedTabs().includes(tabName)) return;
  adminViewState.activeTab = tabName;
  ADMIN_TAB_NAMES.forEach((tab) => {
    const button = byId(`tabBtn-${tab}`);
    toggleHidden(byId(`adminTab-${tab}`), tab !== tabName);
    if (button && !button.classList.contains('hidden')) button.className = tab === tabName ? TAB_BUTTON_ACTIVE : TAB_BUTTON_IDLE;
  });
}

async function authenticateAdmin(button) {
  const username = byId('adminUserInput').value.trim().toLowerCase();
  const password = byId('adminPassInput').value;
  const errorBox = byId('adminLoginError');

  if (!username || !password) {
    errorBox.textContent = 'Informe login e senha.';
    toggleHidden(errorBox, false);
    return;
  }

  setButtonBusy(button, true, 'Entrando...');
  try {
    const result = await apiClient.post('login', { username, password });
    appStore.session.token = result.token;
    appStore.session.user = result.user;
    persistSession();
    byId('adminPassInput').value = '';
    await loadAdminData();
    showDashboard(adminViewState.requestedTab);
  } catch (err) {
    errorBox.textContent = err.message;
    toggleHidden(errorBox, false);
  } finally {
    setButtonBusy(button, false);
  }
}

async function logoutAdmin() {
  const { token } = appStore.session;
  clearSession();
  showLoginView();
  adminViewState.activeTab = null;
  if (token) apiClient.post('logout', { token }).catch(() => {});
}

async function restoreSession() {
  const saved = readPersistedSession();
  if (!saved || !saved.token) return;
  appStore.session.token = saved.token;
  appStore.session.user = saved.user;
  try {
    const result = await adminCall('session');
    appStore.session.user = result.user;
    persistSession();
    byId('headerAdminLabel').textContent = result.user.role;
    await loadAdminData();
  } catch (err) {
    clearSession();
    showLoginView();
  }
}

async function loadAdminData() {
  const data = await adminCall('admin_data');
  ['athletes', 'payments', 'expenses', 'directors'].forEach((key) => {
    appStore.admin[key] = Array.isArray(data[key]) ? data[key] : [];
  });
}

async function refreshAdminData(button) {
  await runWithButton(button, async () => {
    await Promise.all([loadAdminData(), loadPublicContent({ silent: true })]);
    renderAdminPanels();
  }, { busyLabel: 'Atualizando...', successMessage: 'Dados atualizados a partir da planilha.' });
}

function openChangeOwnPasswordBox() {
  toggleHidden(byId('ownPasswordBox'), false);
  byId('newOwnPasswordInput').focus();
}

function closeChangeOwnPasswordBox() {
  toggleHidden(byId('ownPasswordBox'), true);
  byId('newOwnPasswordInput').value = '';
}

async function saveOwnPassword(button) {
  const newPassword = byId('newOwnPasswordInput').value;
  if (newPassword.length < 6) {
    showToast('A nova senha deve ter pelo menos 6 caracteres.', 'error');
    return;
  }
  const done = await runWithButton(button, () => adminCall('change_password', { newPassword }), { successMessage: 'Sua senha foi alterada.' });
  if (done) closeChangeOwnPasswordBox();
}

async function adminSave(entity, data) {
  const result = await adminCall('save', { entity, data });
  upsertInStore(entity, result.item);
  return result.item;
}

async function adminRemove(entity, id) {
  await adminCall('remove', { entity, id });
  removeFromStore(entity, id);
}

function renderAdminPanels() {
  if (!currentUser()) return;
  const tabs = allowedTabs();
  if (tabs.includes('atletas')) renderAdminAthletes();
  if (tabs.includes('tesouraria')) {
    renderAdminPayments();
    renderAdminExpenses();
    renderPixForm();
  }
  if (tabs.includes('eventos')) renderAdminEvents();
  if (tabs.includes('fotos')) renderAdminPhotos();
  if (tabs.includes('treinador')) renderCoachForm();
  if (tabs.includes('patrocinadores')) renderAdminSponsors();
  if (tabs.includes('arquivos')) renderAdminMaterials();
  if (tabs.includes('diretoria')) renderAdminDirectors();
  if (tabs.includes('integracoes')) renderSettingsForm();
}
