const appStore = {
  content: {
    events: [],
    photos: [],
    sponsors: [],
    materials: [],
    coach: null,
    pix: null,
    settings: null
  },
  admin: {
    athletes: [],
    payments: [],
    expenses: [],
    directors: []
  },
  session: {
    token: '',
    user: null
  },
  status: {
    publicLoadedAt: 0,
    publicLoadFailed: false
  }
};

const PUBLIC_COLLECTIONS = ['events', 'photos', 'sponsors', 'materials'];
const SINGLETON_ENTITIES = ['coach', 'pix', 'settings'];

function collectionFor(entity) {
  return PUBLIC_COLLECTIONS.includes(entity) ? appStore.content : appStore.admin;
}

function upsertInStore(entity, item) {
  if (SINGLETON_ENTITIES.includes(entity)) {
    appStore.content[entity] = item;
    return;
  }
  const bucket = collectionFor(entity);
  const list = bucket[entity] || [];
  const index = list.findIndex((row) => String(row.id) === String(item.id));
  bucket[entity] = index === -1 ? [item, ...list] : list.map((row, i) => (i === index ? item : row));
}

function removeFromStore(entity, id) {
  const bucket = collectionFor(entity);
  bucket[entity] = (bucket[entity] || []).filter((row) => String(row.id) !== String(id));
}

function findInStore(entity, id) {
  return (collectionFor(entity)[entity] || []).find((row) => String(row.id) === String(id)) || null;
}

function contactSettings() {
  const saved = appStore.content.settings || {};
  return {
    email: saved.contactEmail || APP_CONFIG.defaultContact.email,
    instagramUrl: saved.instagramUrl || APP_CONFIG.defaultContact.instagramUrl,
    whatsapp: digitsOnly(saved.whatsapp || APP_CONFIG.defaultContact.whatsapp)
  };
}
