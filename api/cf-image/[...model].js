export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;

    if (!accountId || !apiToken) {
        return res.status(500).json({ error: 'Missing Cloudflare credentials on Vercel' });
    }

    const { model } = req.query;
    const modelPath = Array.isArray(model) ? model.join('/') : model;

    try {
        const cfResponse = await fetch(
            `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${modelPath}`,
            {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${apiToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(req.body),
            }
        );

        const contentType = cfResponse.headers.get('content-type') || '';
        if (contentType.includes('image/')) {
            const buffer = Buffer.from(await cfResponse.arrayBuffer());
            res.setHeader('Content-Type', contentType);
            return res.status(cfResponse.status).send(buffer);
        }

        const data = await cfResponse.text();
        res.setHeader('Content-Type', contentType || 'application/json');
        return res.status(cfResponse.status).send(data);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}