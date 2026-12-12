const DRIVE_ID_PATTERN = /(?:\/d\/|[?&]id=|googleusercontent\.com\/d\/)([a-zA-Z0-9_-]{20,})/;
const YOUTUBE_ID_PATTERN = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([a-zA-Z0-9_-]{11})/;

function extractDriveFileId(url) {
  const str = String(url || '');
  if (!/google(usercontent)?\.com/.test(str)) return '';
  const match = str.match(DRIVE_ID_PATTERN);
  return match ? match[1] : '';
}

function extractYouTubeId(url) {
  const match = String(url || '').match(YOUTUBE_ID_PATTERN);
  return match ? match[1] : '';
}

// Drive's uc?export=view links depend on third-party cookies and break in Safari and private windows,
// so every Drive image is served from the public googleusercontent CDN, with the thumbnail endpoint as backup.
function imageSources(url, fallback = APP_CONFIG.teamLogo) {
  const driveId = extractDriveFileId(url);
  if (driveId) {
    return [
      `https://lh3.googleusercontent.com/d/${driveId}=w1600`,
      `https://drive.google.com/thumbnail?id=${driveId}&sz=w1600`,
      fallback
    ];
  }
  const direct = safeUrl(url, '');
  if (!direct || direct.startsWith('blob:')) return [fallback];
  return direct === fallback ? [direct] : [direct, fallback];
}

function imageTag({ src, alt = '', className = '', fallback = APP_CONFIG.teamLogo, hideOnError = false }) {
  const [first, ...rest] = imageSources(src, fallback);
  const attrs = [
    `src="${escapeHtml(first)}"`,
    `alt="${escapeHtml(alt)}"`,
    `class="${escapeHtml(className)}"`,
    'loading="lazy"',
    'referrerpolicy="no-referrer"'
  ];
  if (hideOnError) attrs.push('data-hide-on-error="true"');
  else if (rest.length) attrs.push(`data-fallbacks="${escapeHtml(rest.join('|'))}"`);
  return `<img ${attrs.join(' ')} />`;
}

function setImageSource(img, src, fallback = APP_CONFIG.teamLogo) {
  if (!img) return;
  const [first, ...rest] = imageSources(src, fallback);
  img.referrerPolicy = 'no-referrer';
  img.dataset.fallbacks = rest.join('|');
  img.src = first;
}

function isTeamAsset(url) {
  return url === APP_CONFIG.teamLogo || url === APP_CONFIG.sponsorLogo || !url;
}

function handleImageError(event) {
  const img = event.target;
  if (!(img instanceof HTMLImageElement)) return;
  if (img.dataset.hideOnError === 'true') {
    img.style.display = 'none';
    return;
  }
  const queue = (img.dataset.fallbacks || '').split('|').filter(Boolean);
  if (!queue.length) return;
  img.dataset.fallbacks = queue.slice(1).join('|');
  img.src = queue[0];
}

document.addEventListener('error', handleImageError, true);

function describeVideo(url) {
  const youtubeId = extractYouTubeId(url);
  if (youtubeId) {
    return {
      kind: 'embed',
      embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`,
      thumbnail: `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`
    };
  }
  const driveId = extractDriveFileId(url);
  if (driveId) {
    return {
      kind: 'embed',
      embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
      thumbnail: `https://drive.google.com/thumbnail?id=${driveId}&sz=w1000`
    };
  }
  return { kind: 'file', src: safeUrl(url, ''), thumbnail: '' };
}

function videoPlayerHtml(url, { autoplay = false, className = 'w-full h-full' } = {}) {
  const video = describeVideo(url);
  if (video.kind === 'embed') {
    const src = autoplay ? `${video.embedUrl}${video.embedUrl.includes('?') ? '&' : '?'}autoplay=1` : video.embedUrl;
    return `<iframe src="${escapeHtml(src)}" class="${className} border-0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  }
  if (!video.src) return '<div class="w-full h-full flex items-center justify-center bg-black text-white text-xs font-bold">Vídeo indisponível</div>';
  return `<video src="${escapeHtml(video.src)}" controls playsinline ${autoplay ? 'autoplay' : ''} preload="metadata" class="${className} object-contain bg-black"></video>`;
}

function preloadImage(url) {
  const [first] = imageSources(url);
  const img = new Image();
  img.referrerPolicy = 'no-referrer';
  img.src = first;
}
