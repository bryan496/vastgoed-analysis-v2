export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-rw-token, x-rw-afdeling');
  if (req.method === 'OPTIONS') return res.status(200).end();
  const token = req.headers['x-rw-token'];
  const afdelingscode = req.headers['x-rw-afdeling'];
  if (!token || !afdelingscode) return res.status(400).json({ error: 'Missende headers' });
  const { status, actief = 'true', aantal = '100', vanaf } = req.query;
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  params.append('actief', actief);
  params.append('aantal', aantal);
  if (vanaf) params.append('vanaf', vanaf);
  const url = `https://api.realworks.nl/aankoop/v3/objecten/${encodeURIComponent(afdelingscode)}?${params.toString()}`;
  try {
    const response = await fetch(url, { headers: { 'Authorization': token } });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: 'Realworks fout', details: data });
    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ error: 'Proxy fout', message: error.message });
  }
}
