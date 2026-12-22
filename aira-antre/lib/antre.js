// Antrean perintah Aira: satu blob JSON per perintah (Vercel Blob),
// fallback memori hanya bila BLOB_READ_WRITE_TOKEN belum ada.
const crypto = require('crypto');

function tokenBenar(req) {
  const diharapkan = process.env.ANTRE_TOKEN || '';
  const dari = (req.headers['x-antre-token'] || '') ||
    ((req.headers.authorization || '').replace(/^Bearer\s+/i, '')) ||
    ((req.query && req.query.token) || '');
  if (!diharapkan || !dari || dari.length !== diharapkan.length) return false;
  return crypto.timingSafeEqual(Buffer.from(dari), Buffer.from(diharapkan));
}

let memori = global.__antreMemori || (global.__antreMemori = []);

async function tambah(teks) {
  const item = { id: Date.now() + '-' + crypto.randomBytes(4).toString('hex'),
                 teks, waktu: new Date().toISOString() };
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = require('@vercel/blob');
    await put('antre/' + item.id + '.json', JSON.stringify(item),
      { access: 'private', addRandomSuffix: false, contentType: 'application/json' });
  } else {
    memori.push(item);
  }
  return item;
}

async function ambilSemua() {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { list, del, get } = require('@vercel/blob');
    const { blobs } = await list({ prefix: 'antre/' });
    const hasil = [];
    for (const b of blobs.sort((a, b2) => a.pathname.localeCompare(b2.pathname))) {
      try {
        const r = await get(b.pathname, { access: 'private' });
        const teks = await new Response(r.stream).text();
        hasil.push(JSON.parse(teks));
      } catch (e) { /* blob rusak dilewati */ }
      await del(b.url).catch(() => {});
    }
    return hasil;
  }
  const hasil = memori; memori = global.__antreMemori = [];
  return hasil;
}

module.exports = { tokenBenar, tambah, ambilSemua };
