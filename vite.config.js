import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const urlFetcherPlugin = () => ({
  name: 'url-fetcher-proxy',
  configureServer(server) {
    server.middlewares.use('/api/fetch-url', async (req, res) => {
      try {
        const reqUrl = new URL(req.url, 'http://localhost');
        const targetUrl = reqUrl.searchParams.get('url');
        if (!targetUrl) {
          res.statusCode = 400;
          res.end(JSON.stringify({ ok: false, error: 'URL required' }));
          return;
        }

        // Jika pautan Scribd, tarik teks sebenar dari halaman embed + JSONP halaman 1-3
        const scribdMatch = targetUrl.match(/scribd\.com\/(?:document|doc|presentation)\/(\d+)/i);
        if (scribdMatch) {
          const embedUrl = `https://www.scribd.com/embeds/${scribdMatch[1]}/content?start_page=1&view_mode=scroll`;
          const embedRes = await fetch(embedUrl, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
          });
          const embedHtml = await embedRes.text();
          let extractedPagesHtml = embedHtml;

          // Cari semua pautan JSONP halaman (pages/1-..., pages/2-...) dalam HTML embed Scribd
          const jsonpUrls = [...embedHtml.matchAll(/https:\/\/[^"'\s\\]+pages\/\d+-[^"'\s\\]+\.jsonp/g)]
            .map((m) => m[0])
            .slice(0, 15);

          for (const jUrl of jsonpUrls) {
            try {
              const pRes = await fetch(jUrl);
              const pRaw = await pRes.text();
              // Buka balutan JSONP: window.page1_callback(["<html>..."])
              const jsonStart = pRaw.indexOf('[');
              const jsonEnd = pRaw.lastIndexOf(']');
              if (jsonStart !== -1 && jsonEnd !== -1) {
                const parsedArr = JSON.parse(pRaw.slice(jsonStart, jsonEnd + 1));
                extractedPagesHtml += `\n<div>${parsedArr.join(' ')}</div>`;
              }
            } catch {
              // Abaikan jika halaman seterusnya tiada
            }
          }

          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true, kind: 'html', html: extractedPagesHtml, isScribdEmbed: true }));
          return;
        }

        const response = await fetch(targetUrl, {
          redirect: 'follow',
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/pdf,*/*',
          },
        });

        const contentType = response.headers.get('content-type') || '';
        res.setHeader('Content-Type', 'application/json');

        // 1. Pautan PDF terus -> pulangkan base64 untuk bacaan PDF asli Gemini
        if (contentType.includes('application/pdf') || targetUrl.toLowerCase().endsWith('.pdf')) {
          const arrayBuffer = await response.arrayBuffer();
          const base64 = Buffer.from(arrayBuffer).toString('base64');
          res.end(JSON.stringify({ ok: true, kind: 'pdf', base64 }));
          return;
        }

        // 2. Halaman HTML biasa -> pulangkan HTML
        const html = await response.text();
        res.end(JSON.stringify({ ok: response.ok, kind: 'html', html, isScribdEmbed: false }));
      } catch (err) {
        res.statusCode = 500;
        res.end(JSON.stringify({ ok: false, error: err.message }));
      }
    });
  },
});
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), urlFetcherPlugin()],
    server: {
      proxy: {
        '/api/cf-image': {
          target: `https://api.cloudflare.com/client/v4/accounts/${env.VITE_CF_ACCOUNT_ID}/ai/run`,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/cf-image/, ''),
          headers: {
            Authorization: `Bearer ${env.VITE_CF_API_TOKEN}`,
          },
        },
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('tldraw')) return 'tldraw';
              if (id.includes('@supabase')) return 'supabase';
              if (id.includes('@google/genai')) return 'genai';
            }
          },
        },
      },
    },
  };
});