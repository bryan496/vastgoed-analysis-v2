// Wonen API Proxy — server-side op Vercel
// Fetcht alle actieve listings in Amstelveen via Realworks Wonen v3

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-rw-token, x-rw-afdeling');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const token = req.headers['x-rw-token'];
  if (!token) return res.status(400).json({ error: 'Missende header: x-rw-token' });

  const {
    plaats = 'Amstelveen',
    status = 'BESCHIKBAAR',
    actief = 'true',
    aantal = '100',
    vanaf,
    bouwperiode,
    koopprijsVan,
    koopprijsTot,
  } = req.query;

  const params = new URLSearchParams();
  params.append('plaats', plaats);
  params.append('actief', actief);
  params.append('aantal', aantal);
  if (status) status.split(',').forEach(s => params.append('status', s));
  if (vanaf) params.append('vanaf', vanaf);
  if (bouwperiode) bouwperiode.split(',').forEach(b => params.append('bouwperiode', b));
  if (koopprijsVan) params.append('koopprijsVan', koopprijsVan);
  if (koopprijsTot) params.append('koopprijsTot', koopprijsTot);

  const url = `https://api.realworks.nl/wonen/v3/objecten?${params.toString()}`;

  try {
    const response = await fetch(url, {
      headers: { 'Authorization': token, 'Content-Type': 'application/json' }
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: 'Realworks fout', details: data });
    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ error: 'Proxy fout', message: error.message });
  }
}
