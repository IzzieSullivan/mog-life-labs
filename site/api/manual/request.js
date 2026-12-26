export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  res.status(503).json({
    ok: false,
    error:
      'Manual delivery is not configured yet. No email was sent and no file was released.',
  });
}
