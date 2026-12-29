export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
    }

    const accountId = process.env.VITE_CF_ACCOUNT_ID || process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.VITE_CF_API_TOKEN || process.env.CLOUDFLARE_API_TOKEN;

    if (!accountId || !apiToken) {
        return res.status(500).json({ error: 'Missing Cloudflare credentials in Vercel env.' });
    }

    try {
        const { prompt } = req.body || {};
        if (!prompt) {
            return res.status(400).json({ error: 'Prompt is required.' });
        }

        const cfRes = await fetch(
            `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
            {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${apiToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ prompt }),
            }
        );

        const data = await cfRes.json();
        return res.status(cfRes.status).json(data);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}