const { tokenBenar, ambilSemua } = require('../lib/antre');
module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET saja' });
  if (!tokenBenar(req)) return res.status(401).json({ error: 'token salah' });
  const perintah = await ambilSemua();
  return res.status(200).json({ ok: true, perintah });
};
