// Links dos patrocinadores: site, WhatsApp ou Instagram aberto ao clicar na logo.
// © Antero Consultoria e Registro de Marcas. Todos os direitos reservados.

const SPONSOR_WHATSAPP_MESSAGE = 'Olá! Vi a sua marca no site do Maracanaú Master Vôlei Masculino.';

const SPONSOR_LINK_TYPES = {
  site: {
    label: 'Site',
    action: 'Visitar site',
    placeholder: 'Ex.: www.empresa.com.br',
    help: 'Digite o endereço do site. Não precisa colocar “https://”.',
    icon: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path stroke-linecap="round" d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>'
  },
  whatsapp: {
    label: 'WhatsApp',
    action: 'Falar no WhatsApp',
    placeholder: 'Ex.: (85) 99999-9999',
    help: 'Digite o número com DDD. O código do Brasil (+55) é colocado automaticamente.',
    icon: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 20l1.3-3.9A8 8 0 1 1 8 19.1L4 20z"/><path stroke-linecap="round" stroke-linejoin="round" d="M9 9.5c.3 1.9 1.7 3.6 3.6 4.4l1.1-1 1.8.8-.3 1.5c-3.4.1-6.4-2.8-6.6-6.2l1.5-.4.8 1.8-1 1.1"/></svg>'
  },
  instagram: {
    label: 'Instagram',
    action: 'Ver Instagram',
    placeholder: 'Ex.: @empresa',
    help: 'Digite o @ do perfil ou cole o link do Instagram.',
    icon: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.8"/><circle cx="17.2" cy="6.8" r="0.8" fill="currentColor"/></svg>'
  }
};

// Monta o endereço final a partir do tipo e do texto digitado. Devolve '' se não for válido.
function buildSponsorUrl(type, raw) {
  const value = String(raw || '').trim();
  if (!value || !SPONSOR_LINK_TYPES[type]) return '';

  if (type === 'site') {
    const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    try {
      const url = new URL(withProtocol);
      if (!/^https?:$/.test(url.protocol) || !url.hostname.includes('.')) return '';
      return url.href;
    } catch (err) {
      return '';
    }
  }

  if (type === 'whatsapp') {
    let digits = value.replace(/\D/g, '');
    if (digits.length === 10 || digits.length === 11) digits = `55${digits}`;
    if (digits.length < 12 || digits.length > 15) return '';
    return `https://wa.me/${digits}?text=${encodeURIComponent(SPONSOR_WHATSAPP_MESSAGE)}`;
  }

  if (type === 'instagram') {
    let user = value;
    const fromUrl = value.match(/instagram\.com\/([^/?#\s]+)/i);
    if (fromUrl) user = fromUrl[1];
    user = user.replace(/^@/, '').trim();
    if (!/^[A-Za-z0-9._]{1,30}$/.test(user)) return '';
    return `https://www.instagram.com/${user}/`;
  }

  return '';
}

function sponsorLinkUrl(sponsor) {
  if (!sponsor || sponsor.available) return '';
  return buildSponsorUrl(sponsor.linkTipo, sponsor.link);
}

// Envolve o conteúdo (logo, nome) num link, quando o patrocinador tiver um cadastrado.
function sponsorLinkWrap(sponsor, innerHtml, className = '') {
  const url = sponsorLinkUrl(sponsor);
  if (!url) return innerHtml;
  const type = SPONSOR_LINK_TYPES[sponsor.linkTipo];
  const label = `${type.action}: ${sponsor.nome}`;
  return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}" class="${className} cursor-pointer transition hover:scale-[1.03] hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyanbrand-600 rounded-xl">${innerHtml}</a>`;
}

// Etiqueta pequena (ex.: "Falar no WhatsApp") mostrada junto da logo.
function sponsorLinkBadge(sponsor, className = '') {
  const url = sponsorLinkUrl(sponsor);
  if (!url) return '';
  const type = SPONSOR_LINK_TYPES[sponsor.linkTipo];
  return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyanbrand-100 text-cyanbrand-600 hover:bg-cyanbrand-600 hover:text-white text-[11px] font-extrabold uppercase tracking-wide transition cursor-pointer ${className}">${type.icon}<span>${escapeHtml(type.action)}</span></a>`;
}
