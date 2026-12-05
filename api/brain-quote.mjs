export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Método indisponível.' })
  }
  const { contact_name, service, details = '' } = req.body ?? {}
  if (typeof contact_name !== 'string' || !contact_name.trim() || contact_name.length > 80 ||
      typeof service !== 'string' || service.length > 80 ||
      typeof details !== 'string' || details.length > 1500) {
    return res.status(400).json({ error: 'Confira os dados do orçamento.' })
  }

  const { BRAIN_SUPABASE_URL, BRAIN_PUBLISHABLE_KEY, BRAIN_INTAKE_TOKEN } = process.env
  if (!BRAIN_SUPABASE_URL || !BRAIN_PUBLISHABLE_KEY || !BRAIN_INTAKE_TOKEN) {
    return res.status(503).json({ error: 'Registro de orçamentos indisponível.' })
  }

  try {
    const result = await fetch(new URL('/rest/v1/rpc/submit_danieltech_quote_from_site', BRAIN_SUPABASE_URL), {
      method: 'POST',
      headers: { apikey: BRAIN_PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ contact_name, service, details, intake_token: BRAIN_INTAKE_TOKEN }),
      signal: AbortSignal.timeout(4500),
    })
    if (!result.ok) return res.status(502).json({ error: 'O registro não pôde ser confirmado.' })
    return res.status(200).json({ ok: true })
  } catch {
    return res.status(502).json({ error: 'O registro não pôde ser confirmado.' })
  }
}
