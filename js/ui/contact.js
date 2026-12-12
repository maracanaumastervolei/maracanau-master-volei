const TEAM_NAME = 'Maracanaú Master Vôlei Masculino';

function whatsappLink(text) {
  const { whatsapp } = contactSettings();
  if (!whatsapp) return '';
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`;
}

function mailtoLink(subject, lines) {
  const { email } = contactSettings();
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
}

function openWhatsapp(text) {
  const link = whatsappLink(text);
  if (!link) {
    showToast('O WhatsApp da diretoria ainda não foi configurado. Use o e-mail ou o Instagram.', 'error');
    return;
  }
  openExternal(link);
}

function syncContactLinks() {
  const { email, instagramUrl, whatsapp } = contactSettings();
  const emailLink = byId('hubEmailLink');
  const waLink = byId('hubWhatsappLink');
  const igLink = byId('hubInstagramLink');

  if (emailLink) emailLink.href = `mailto:${email}?subject=${encodeURIComponent(`Dúvidas – ${TEAM_NAME}`)}`;
  if (byId('hubEmailText')) byId('hubEmailText').textContent = email;
  if (igLink) igLink.href = instagramUrl;

  if (waLink) {
    toggleHidden(waLink, !whatsapp);
    if (whatsapp) waLink.href = whatsappLink(`Olá, gostaria de falar com a diretoria do ${TEAM_NAME}.`);
  }
  if (byId('hubWhatsappText')) byId('hubWhatsappText').textContent = whatsapp ? `+${whatsapp}` : '';
  if (byId('hubInstagramText')) byId('hubInstagramText').textContent = instagramHandle(instagramUrl);

  const floatWhatsapp = byId('floatWhatsappLink');
  if (floatWhatsapp) {
    toggleHidden(floatWhatsapp, !whatsapp);
    if (whatsapp) floatWhatsapp.href = whatsappLink(`Olá, vim pelo site e gostaria de falar com a diretoria do ${TEAM_NAME}.`);
  }
  const floatInstagram = byId('floatInstagramLink');
  if (floatInstagram) floatInstagram.href = instagramUrl;
}

function instagramHandle(url) {
  const match = String(url || '').match(/instagram\.com\/([^/?#]+)/i);
  return match ? `@${match[1]}` : url;
}

function openContactHubModal() {
  syncContactLinks();
  openModal('contactHubModal');
}

function closeContactHubModal() {
  closeModal('contactHubModal');
}

function buildHubMessage() {
  const sender = (byId('hubSenderName').value || '').trim();
  const subject = (byId('hubSubject').value || 'Contato').trim();
  const message = (byId('hubCustomMessage').value || '').trim();
  return [
    `Olá, equipe ${TEAM_NAME}!`,
    sender ? `Nome: ${sender}` : '',
    `Assunto: ${subject}`,
    message ? `Mensagem: ${message}` : 'Gostaria de obter mais informações.'
  ].filter(Boolean).join('\n');
}

function sendDirectToWhatsapp() {
  openWhatsapp(buildHubMessage());
}

// Instagram has no URL parameter for pre-filled direct messages, so the text goes to the clipboard first.
function shareViaInstagram(text, feedbackElement) {
  const notice = 'Mensagem copiada! No Instagram, abra o Direct e cole o texto.';
  copyToClipboard(text)
    .then(() => {
      if (feedbackElement) {
        feedbackElement.textContent = notice;
        toggleHidden(feedbackElement, false);
      } else {
        showToast(notice, 'success');
      }
    })
    .catch(() => showToast('Não foi possível copiar a mensagem. Copie o texto manualmente.', 'error'));
  openExternal(contactSettings().instagramUrl);
}

function sendDirectToInstagram() {
  shareViaInstagram(buildHubMessage(), byId('hubMsgFeedback'));
}

function eventSummary(ev) {
  return [
    `*${ev.title}* (${ev.type} – ${ev.financeMode || 'Solidário'})`,
    `Data: ${formatDateBR(ev.date)}${ev.time ? ` às ${formatTimeBR(ev.time)}` : ''}`,
    `Local: ${ev.location || 'Maracanaú – CE'}`
  ].join('\n');
}

function shareEventToWhatsapp(eventId) {
  const ev = findInStore('events', eventId);
  if (ev) openWhatsapp(`Olá, ${TEAM_NAME}! Tenho interesse/dúvida sobre o evento:\n${eventSummary(ev)}`);
}

function shareEventToInstagram(eventId) {
  const ev = findInStore('events', eventId);
  if (ev) shareViaInstagram(`Olá, ${TEAM_NAME}! Tenho interesse/dúvida sobre o evento:\n${eventSummary(ev).replace(/\*/g, '')}`);
}
