const STATUS_APPROVED = 'Aprovado';
const STATUS_CONFIRMED = 'Confirmado';

function statusBadge(status, positive) {
  const tone = status === positive ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800';
  return `<span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${tone}">${escapeHtml(status)}</span>`;
}

function emptyRow(colspan, message) {
  return `<tr><td colspan="${colspan}" class="p-4 text-center text-ink-500">${escapeHtml(message)}</td></tr>`;
}

function receiptLink(url, name, className) {
  const label = escapeHtml(name || 'Comprovante');
  const href = String(url || '');
  if (href.startsWith('data:')) return `<a href="${escapeHtml(href)}" download="${label}" class="${className}">${label}</a>`;
  const safe = safeUrl(href, '');
  if (!safe) return `<span class="text-ink-500">${label}</span>`;
  return `<a href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer" class="${className}">${label}</a>`;
}

function rowAction(label, handler, id, tone) {
  const tones = {
    ok: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    danger: 'bg-red-600 hover:bg-red-700 text-white'
  };
  return `<button type="button" onclick="${handler}('${escapeHtml(id)}', this)" class="px-2.5 py-1 rounded-lg ${tones[tone]} font-bold cursor-pointer">${label}</button>`;
}

// ---------------------------------------------------------------- athletes

function renderAdminAthletes() {
  const { athletes } = appStore.admin;
  byId('countAtletas').textContent = athletes.length;
  byId('athletePermNote').textContent = canDeleteAthletes()
    ? 'Permissão completa: você pode homologar e excluir registros de atletas.'
    : 'Permissão de consulta e homologação (exclusão restrita ao Presidente e ADM Site).';

  const tbody = byId('adminAthletesTable');
  if (!athletes.length) {
    tbody.innerHTML = emptyRow(6, 'Nenhum atleta cadastrado ainda.');
    return;
  }
  tbody.innerHTML = athletes.map((a) => `
    <tr class="hover:bg-slate-50">
      <td class="p-3">
        <div class="font-bold text-sapphire-950">${escapeHtml(a.nome)}</div>
        <div class="text-[11px] text-ink-500">${escapeHtml(a.protocolo)} • CPF: ${escapeHtml(a.cpf)}</div>
        ${a.nascimento ? `<div class="text-[11px] text-ink-500">Nascimento: ${escapeHtml(formatDateBR(a.nascimento))}</div>` : ''}
      </td>
      <td class="p-3">
        <span class="font-extrabold text-cyanbrand-600">${escapeHtml(a.categoria || 'Master')}</span><br/>
        <span class="text-ink-700">${escapeHtml(a.posicao)}</span>
      </td>
      <td class="p-3 text-ink-700 font-medium">${escapeHtml(a.telefone)}</td>
      <td class="p-3">
        <div class="text-ink-700">${escapeHtml(a.emergencia)}</div>
        <div class="text-[11px] text-amber-700 font-semibold">Saúde: ${escapeHtml(a.saude)}</div>
        <div class="text-[10px] text-ink-500">Uso de imagem: ${a.imagemAutorizada ? 'autorizado' : 'não autorizado'}</div>
      </td>
      <td class="p-3">${statusBadge(a.status, STATUS_APPROVED)}</td>
      <td class="p-3 text-right space-x-1 whitespace-nowrap">
        ${a.status !== STATUS_APPROVED ? rowAction('Homologar', 'approveAthlete', a.id, 'ok') : ''}
        ${canDeleteAthletes() ? rowAction('Excluir', 'removeAthlete', a.id, 'danger') : ''}
      </td>
    </tr>
  `).join('');
}

async function approveAthlete(id, button) {
  await runWithButton(button, async () => {
    await adminSave('athletes', { id, status: STATUS_APPROVED });
    renderAdminAthletes();
  }, { busyLabel: '...', successMessage: 'Atleta homologado.' });
}

async function removeAthlete(id, button) {
  const athlete = findInStore('athletes', id);
  if (!athlete || !confirmAction(`Excluir definitivamente o cadastro de ${athlete.nome}?`)) return;
  await runWithButton(button, async () => {
    await adminRemove('athletes', id);
    renderAdminAthletes();
  }, { busyLabel: '...', successMessage: 'Cadastro excluído.' });
}

function exportAthletesCSV() {
  const rows = appStore.admin.athletes.map((a) => [
    a.protocolo, a.dataHora, a.nome, a.cpf, formatDateBR(a.nascimento), a.categoria, a.posicao, a.telefone,
    a.emergencia, a.saude, a.imagemAutorizada ? 'Sim' : 'Não', a.status
  ]);
  downloadCsv('Elenco_Maracanau_Master.csv', [
    ['Protocolo', 'Data do cadastro', 'Nome', 'CPF', 'Nascimento', 'Categoria', 'Posição', 'WhatsApp', 'Emergência', 'Saúde', 'Uso de imagem', 'Status'],
    ...rows
  ]);
}

// ---------------------------------------------------------------- treasury

function paymentAmount(payment) {
  return typeof payment.valorNum === 'number' && payment.valorNum ? payment.valorNum : parseCurrency(payment.valor);
}

function updateFinancialSummary() {
  const income = appStore.admin.payments
    .filter((p) => p.status === STATUS_CONFIRMED)
    .reduce((sum, p) => sum + paymentAmount(p), 0);
  const costs = appStore.admin.expenses.reduce((sum, e) => sum + parseCurrency(e.valorNum), 0);
  byId('finTotalReceitas').textContent = formatCurrency(income);
  byId('finTotalDespesas').textContent = formatCurrency(costs);
  byId('finSaldoAtual').textContent = formatCurrency(income - costs);
}

function renderAdminPayments() {
  const { payments } = appStore.admin;
  byId('countPagamentos').textContent = payments.length;
  const tbody = byId('adminPaymentsTable');
  tbody.innerHTML = payments.length ? payments.map((p) => `
    <tr class="hover:bg-slate-50">
      <td class="p-3">
        <div class="font-bold text-sapphire-950">${escapeHtml(p.atleta)}</div>
        <div class="text-[11px] text-ink-500">Enviado em ${escapeHtml(p.dataEnvio)}</div>
      </td>
      <td class="p-3">
        <span class="font-extrabold text-sapphire-800">${escapeHtml(p.mes)}</span><br/>
        <span class="text-emerald-700 font-bold">${escapeHtml(formatCurrency(paymentAmount(p)))}</span>
      </td>
      <td class="p-3">${receiptLink(p.comprovanteData, p.comprovanteNome, 'text-cyanbrand-600 underline font-bold')}</td>
      <td class="p-3">${statusBadge(p.status, STATUS_CONFIRMED)}</td>
      <td class="p-3 text-right space-x-1 whitespace-nowrap">
        ${p.status !== STATUS_CONFIRMED ? rowAction('Dar Baixa', 'confirmPayment', p.id, 'ok') : ''}
        ${rowAction('Excluir', 'removePayment', p.id, 'danger')}
      </td>
    </tr>
  `).join('') : emptyRow(5, 'Nenhum comprovante recebido ainda.');
  updateFinancialSummary();
}

async function confirmPayment(id, button) {
  await runWithButton(button, async () => {
    await adminSave('payments', { id, status: STATUS_CONFIRMED });
    renderAdminPayments();
  }, { busyLabel: '...', successMessage: 'Baixa registrada.' });
}

async function removePayment(id, button) {
  const payment = findInStore('payments', id);
  if (!payment || !confirmAction(`Excluir o comprovante de ${payment.atleta} (${payment.mes})?`)) return;
  await runWithButton(button, async () => {
    await adminRemove('payments', id);
    renderAdminPayments();
  }, { busyLabel: '...', successMessage: 'Comprovante excluído.' });
}

function renderAdminExpenses() {
  const { expenses } = appStore.admin;
  const tbody = byId('adminExpensesTable');
  if (!byId('expDateInput').value) byId('expDateInput').value = todayIso();
  tbody.innerHTML = expenses.length ? expenses.map((e) => `
    <tr class="hover:bg-slate-50">
      <td class="p-3">
        <div class="font-bold text-sapphire-950">${escapeHtml(formatDateBR(e.data))}</div>
        <div class="text-[11px] text-cyanbrand-600 font-semibold">${escapeHtml(e.categoria)}</div>
      </td>
      <td class="p-3">
        <div class="text-ink-900 font-medium">${escapeHtml(e.descricao)}</div>
        ${e.comprovanteData ? receiptLink(e.comprovanteData, e.comprovanteNome, 'text-[11px] text-cyanbrand-600 underline font-bold') : ''}
        ${e.lancadoPor ? `<div class="text-[10px] text-ink-500">Lançado por ${escapeHtml(e.lancadoPor)}</div>` : ''}
      </td>
      <td class="p-3 font-extrabold text-red-600">${escapeHtml(formatCurrency(e.valorNum))}</td>
      <td class="p-3 text-right">${rowAction('Excluir', 'removeExpense', e.id, 'danger')}</td>
    </tr>
  `).join('') : emptyRow(4, 'Nenhum custo de manutenção lançado ainda.');
  updateFinancialSummary();
}

async function addExpenseEntry(button) {
  const fileInput = byId('expReceiptInput');
  const file = fileInput.files[0];
  const expense = {
    categoria: byId('expCatInput').value,
    descricao: byId('expDescInput').value.trim(),
    valorNum: parseCurrency(byId('expValInput').value),
    data: byId('expDateInput').value || todayIso()
  };
  if (!expense.descricao || expense.valorNum <= 0) {
    showToast('Informe a descrição e um valor válido para o custo.', 'error');
    return;
  }

  const saved = await runWithButton(button, async () => {
    if (file) {
      assertFileSize(file);
      expense.comprovanteNome = file.name;
      expense.comprovanteData = file.type.startsWith('image/') ? await compressImage(file, 1600, 0.8) : await readFileAsDataUrl(file);
    }
    await adminSave('expenses', expense);
    renderAdminExpenses();
    return true;
  }, { successMessage: 'Custo lançado na prestação de contas.' });

  if (saved) {
    byId('expDescInput').value = '';
    byId('expValInput').value = '';
    fileInput.value = '';
  }
}

async function removeExpense(id, button) {
  const expense = findInStore('expenses', id);
  if (!expense || !confirmAction(`Excluir o lançamento "${expense.descricao}"?`)) return;
  await runWithButton(button, async () => {
    await adminRemove('expenses', id);
    renderAdminExpenses();
  }, { busyLabel: '...', successMessage: 'Lançamento excluído.' });
}

function exportFinancialReportCSV() {
  const toCsvNumber = (value) => value.toFixed(2).replace('.', ',');
  const rows = [['Tipo', 'Data', 'Atleta / Categoria', 'Referência / Descrição', 'Valor (R$)', 'Status / Anexo']];
  appStore.admin.payments.forEach((p) => {
    rows.push(['Receita (mensalidade)', p.dataEnvio, p.atleta, p.mes, toCsvNumber(paymentAmount(p)), `${p.status} (${p.comprovanteNome || 'sem anexo'})`]);
  });
  appStore.admin.expenses.forEach((e) => {
    rows.push(['Despesa (manutenção)', formatDateBR(e.data), e.categoria, e.descricao, toCsvNumber(-Math.abs(parseCurrency(e.valorNum))), e.comprovanteNome || '']);
  });
  downloadCsv('Prestacao_de_Contas_Maracanau_Master.csv', rows);
}
