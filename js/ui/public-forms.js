function fieldValue(id) {
  const el = byId(id);
  return el ? String(el.value || '').trim() : '';
}

function submitButtonOf(form) {
  return form.querySelector('button[type="submit"]');
}

function contactActionsHtml(mailHref, whatsappText, labels) {
  const waHref = whatsappLink(whatsappText);
  return `
    <div class="flex flex-wrap gap-2.5">
      <a href="${escapeHtml(mailHref)}" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sapphire-800 hover:bg-sapphire-900 text-white font-extrabold text-xs uppercase tracking-wider shadow-sm transition">${labels.mail}</a>
      ${waHref ? `<a href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider shadow-sm transition">${labels.whatsapp}</a>` : ''}
    </div>
  `;
}

async function submitAthleteForm(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const feedback = byId('formFeedback');
  const athlete = {
    nome: fieldValue('nome'),
    cpf: fieldValue('cpf'),
    nascimento: fieldValue('nascimento'),
    categoria: fieldValue('categoriaMaster'),
    posicao: fieldValue('posicao'),
    telefone: fieldValue('telefone'),
    email: fieldValue('emailAtleta'),
    emergencia: fieldValue('emergencia'),
    saude: fieldValue('saude') || 'Nenhuma',
    imagemAutorizada: byId('aceiteImagem').checked,
    aceiteEtica: byId('aceiteEtica').checked,
    aceiteLgpd: byId('aceiteLgpd').checked
  };

  if (!isValidCpf(athlete.cpf)) {
    setInlineFeedback(feedback, '<p>CPF inválido. Confira os números digitados.</p>', 'error');
    byId('cpf').focus();
    return;
  }
  if (digitsOnly(athlete.telefone).length < 10) {
    setInlineFeedback(feedback, '<p>Informe um WhatsApp com DDD.</p>', 'error');
    byId('telefone').focus();
    return;
  }

  if (athlete.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(athlete.email)) {
    setInlineFeedback(feedback, '<p>E-mail inválido. Confira o endereço ou deixe o campo em branco.</p>', 'error');
    byId('emailAtleta').focus();
    return;
  }

  const result = await runWithButton(submitButtonOf(form), () => apiClient.post('register_athlete', { data: athlete }), { busyLabel: 'Enviando cadastro...' });
  if (!result) return;

  const registeredAt = new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  const summary = [
    `NOVO CADASTRO – ${TEAM_NAME.toUpperCase()}`,
    `Protocolo: ${result.protocolo}`,
    `Atleta: ${athlete.nome}`,
    `Categoria: ${athlete.categoria}`,
    `Posição: ${athlete.posicao}`,
    `WhatsApp: ${athlete.telefone}`
  ];
  setInlineFeedback(feedback, `
    <div>
      <p class="font-extrabold text-base">Cadastro registrado com sucesso!</p>
      <p class="mt-1">Protocolo: <strong class="font-mono bg-emerald-200 px-2 py-0.5 rounded">${escapeHtml(result.protocolo)}</strong></p>
      <p class="mt-1 text-xs">Sua ficha já está na base da diretoria.</p>
    </div>
  `, 'success');
  showRegistrationSuccess(athlete, result.protocolo, registeredAt, summary, result.emailSent);
  form.reset();
}

let lastRegistrationReceipt = '';

function registrationReceiptText(athlete, protocolo, registeredAt) {
  return [
    `✅ COMPROVANTE DE CADASTRO – ${TEAM_NAME.toUpperCase()}`,
    `Protocolo: ${protocolo}`,
    `Atleta: ${athlete.nome}`,
    `Categoria: ${athlete.categoria}`,
    `Posição: ${athlete.posicao}`,
    `Data: ${registeredAt}`,
    'Cadastro recebido pela diretoria.'
  ].join('\n');
}

function showRegistrationSuccess(athlete, protocolo, registeredAt, summary, emailSent) {
  lastRegistrationReceipt = registrationReceiptText(athlete, protocolo, registeredAt);
  byId('regSuccessProtocol').textContent = protocolo;
  const rows = [['Atleta', athlete.nome], ['Categoria', athlete.categoria], ['Posição', athlete.posicao], ['Data', registeredAt]];
  byId('regSuccessDetails').innerHTML = rows.map(([label, value]) => `
    <dt class="font-bold text-ink-500">${escapeHtml(label)}</dt>
    <dd class="col-span-2 font-semibold text-ink-900">${escapeHtml(value)}</dd>
  `).join('');
  const emailNote = byId('regSuccessEmail');
  toggleHidden(emailNote, !athlete.email);
  if (athlete.email) {
    emailNote.textContent = emailSent
      ? `Enviamos uma cópia deste comprovante para ${athlete.email}. Se não encontrar, olhe também a caixa de spam.`
      : `Não conseguimos enviar o e-mail para ${athlete.email} agora, mas o cadastro está registrado. Guarde este comprovante.`;
    emailNote.className = `text-xs font-semibold rounded-xl px-3 py-2 ${emailSent ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`;
  }
  byId('regSuccessWhatsapp').href = `https://wa.me/?text=${encodeURIComponent(lastRegistrationReceipt)}`;
  const notify = byId('regSuccessNotify');
  const notifyHref = whatsappLink(summary.join('\n'));
  toggleHidden(notify, !notifyHref);
  if (notifyHref) notify.href = notifyHref;
  openModal('registrationSuccessModal');
}

function closeRegistrationSuccess() { closeModal('registrationSuccessModal'); }

async function copyRegistrationReceipt(button) {
  try {
    await copyToClipboard(lastRegistrationReceipt);
    showToast('Comprovante copiado. Cole onde quiser guardar.', 'success');
  } catch (err) {
    showToast('Não foi possível copiar. Tire um print desta tela.', 'error');
  }
}

async function submitPaymentForm(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const feedback = byId('paymentFeedback');
  const file = byId('payReceipt').files[0];
  const payment = {
    atleta: fieldValue('payAtleta'),
    mes: fieldValue('payMes'),
    valor: fieldValue('payValor')
  };

  if (!file) {
    setInlineFeedback(feedback, '<p>Anexe o comprovante do PIX.</p>', 'error');
    return;
  }
  if (parseCurrency(payment.valor) <= 0) {
    setInlineFeedback(feedback, '<p>Informe o valor pago.</p>', 'error');
    return;
  }

  const result = await runWithButton(submitButtonOf(form), async () => {
    assertFileSize(file);
    const dataUrl = file.type.startsWith('image/') ? await compressImage(file, 1600, 0.8) : await readFileAsDataUrl(file);
    return apiClient.post('register_payment', {
      data: Object.assign({}, payment, { comprovanteNome: file.name, comprovanteData: dataUrl })
    });
  }, { busyLabel: 'Enviando comprovante...' });
  if (!result) return;

  const waText = [`COMPROVANTE TAXA ASSOCIATIVA – ${TEAM_NAME.toUpperCase()}`, `Atleta: ${payment.atleta}`, `Mês: ${payment.mes}`, `Valor: ${payment.valor}`].join('\n');
  const waHref = whatsappLink(waText);
  setInlineFeedback(feedback, `
    <p>Comprovante registrado para <strong>${escapeHtml(payment.atleta)}</strong> (${escapeHtml(payment.mes)} — ${escapeHtml(payment.valor)}). A tesouraria fará a conferência e a baixa.</p>
    ${waHref ? `<a href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider shadow-sm transition">Avisar no WhatsApp</a>` : ''}
  `, 'success');
  byId('payAtleta').value = '';
  byId('payReceipt').value = '';
}

async function submitSponsorInterestForm(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const lead = {
    empresa: fieldValue('spEmpresa'),
    contato: fieldValue('spContato'),
    cota: fieldValue('spCota')
  };
  const result = await runWithButton(submitButtonOf(form), () => apiClient.post('register_sponsor_lead', { data: lead }), { busyLabel: 'Enviando...' });
  if (!result) return;

  const lines = [`SOLICITAÇÃO DE PARCERIA – ${TEAM_NAME.toUpperCase()}`, `Empresa / Marca: ${lead.empresa}`, `Responsável & Contato: ${lead.contato}`, `Modalidade de Apoio: ${lead.cota}`];
  setInlineFeedback(byId('sponsorFeedback'), `
    <p>Solicitação registrada! A diretoria entrará em contato.</p>
    ${contactActionsHtml(mailtoLink(`Solicitação de Parceria / Patrocínio – ${lead.empresa}`, lines), lines.join('\n'), { mail: 'Enviar por e-mail', whatsapp: 'WhatsApp da diretoria' })}
  `, 'success');
  form.reset();
}

function bindPublicForms() {
  byId('athleteForm').addEventListener('submit', submitAthleteForm);
  byId('paymentForm').addEventListener('submit', submitPaymentForm);
  byId('sponsorInterestForm').addEventListener('submit', submitSponsorInterestForm);
}
