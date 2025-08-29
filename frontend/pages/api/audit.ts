
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  const backendUrl = 'http://backend:8000/audit';

  try {
    const backendResponse = await fetch(backendUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(req.body),
    });

    const data = await backendResponse.json();

    if (!backendResponse.ok) {
      // Forward the error status and message from the backend
      return res.status(backendResponse.status).json(data);
    }

    res.status(200).json(data);
  } catch (error) {
    console.error('Error forwarding request to backend:', error);
    res.status(500).json({
      status: 'error',
      code: 'proxy_failed',
      message: 'Failed to connect to the audit backend.',
    });
  }
}
