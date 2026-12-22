const { tokenBenar, tambah } = require('../lib/antre');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST saja' });
  if (!tokenBenar(req)) return res.status(401).json({ error: 'token salah' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const teks = ((body && body.teks) || '').toString().trim().slice(0, 500);
  if (!teks) return res.status(400).json({ error: 'teks kosong' });
  const item = await tambah(teks);
  return res.status(200).json({ ok: true, id: item.id });
};
