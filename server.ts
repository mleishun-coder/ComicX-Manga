import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Simple in-memory per-IP rate limiter for AI generation
const rateBucket = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_MAX = 15;
const RATE_LIMIT_WINDOW_MS = 60_000;

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = rateBucket.get(key);
  if (!entry || now > entry.resetAt) {
    rateBucket.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }
  entry.count += 1;
  return true;
}

const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
};

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const baseUrl =
      process.env.APP_URL ||
      `${req.protocol}://${req.get('host') || 'localhost:3000'}`;
    const staticPaths = [
      '/',
      '/comics',
      '/manga',
      '/manhwa',
      '/anime',
      '/movies',
      '/characters',
      '/story-arcs',
      '/search',
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticPaths
  .map(
    (p) =>
      `  <url><loc>${baseUrl.replace(/\/$/, '')}${p}</loc><changefreq>weekly</changefreq></url>`
  )
  .join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  app.post('/api/ai/generate-summary', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many generation requests. Please wait a minute and try again.',
      });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'AI summary generation is currently unavailable. You can continue creating and editing summaries manually.',
      });
      return;
    }

    const { title, category, universe, sourceNotes } = req.body ?? {};
    if (
      typeof title !== 'string' ||
      title.trim().length < 2 ||
      title.trim().length > 160
    ) {
      res.status(400).json({ error: 'Please provide a valid title (2-160 characters).' });
      return;
    }
    if (
      typeof sourceNotes !== 'string' ||
      sourceNotes.trim().length < 20 ||
      sourceNotes.trim().length > 8000
    ) {
      res.status(400).json({
        error: 'Please provide authorized source notes or story outline (20-8000 characters).',
      });
      return;
    }

    const safeCategory =
      typeof category === 'string' &&
      ['comic', 'manga', 'manhwa', 'anime', 'movie'].includes(category)
        ? category
        : 'comic';
    const safeUniverse =
      typeof universe === 'string' ? universe.trim().slice(0, 80) : 'Unknown Universe';

    try {
      const prompt = [
        `Format: ${safeCategory}`,
        `Universe: ${safeUniverse}`,
        `Title: ${title.trim()}`,
        '',
        'Authorized source notes provided by the editor:',
        sourceNotes.trim(),
        '',
        'Write an original, clear, engaging editorial summary strictly grounded in the provided source notes.',
        'Do NOT invent events, plot twists, or facts not present or directly implied by the notes.',
        'Do NOT reproduce copyrighted scripts or extended dialogue.',
        'If important details are missing from the notes, state that in cautionNote for the human editor to verify.',
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        store: false,
        system_instruction:
          'You are an editorial story analyst for ComicX-Manga, an entertainment knowledge platform. Produce concise, original-wording summaries strictly grounded in the editor-provided notes. Never invent unverified canon events.',
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              quickSummary: {
                type: 'string',
                description: 'A tight 2-4 sentence overview of the core events.',
              },
              detailedBody: {
                type: 'string',
                description:
                  'Structured original summary separated by blank lines covering Introduction, Main Events, Key Developments, Revelations & Ending, and Story Connections.',
              },
              highlights: {
                type: 'array',
                items: { type: 'string' },
                description: '3 to 6 short factual key event bullets.',
              },
              extractedCharacters: {
                type: 'array',
                items: { type: 'string' },
                description: 'Characters explicitly mentioned in the notes.',
              },
              estimatedReadingTime: {
                type: 'integer',
                description: 'Estimated reading time in minutes (1-15).',
              },
              cautionNote: {
                type: 'string',
                description:
                  'Short note flagging any gaps or items requiring human editorial verification before publishing.',
              },
            },
            required: [
              'quickSummary',
              'detailedBody',
              'highlights',
              'extractedCharacters',
              'estimatedReadingTime',
              'cautionNote',
            ],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({
          error: 'No summary text was returned. Please retry or edit manually.',
        });
        return;
      }

      const parsed = JSON.parse(raw);
      res.json({
        quickSummary: String(parsed.quickSummary || '').slice(0, 1600),
        detailedBody: String(parsed.detailedBody || '').slice(0, 12000),
        highlights: Array.isArray(parsed.highlights)
          ? parsed.highlights.slice(0, 8).map((item: unknown) => String(item).slice(0, 200))
          : [],
        extractedCharacters: Array.isArray(parsed.extractedCharacters)
          ? parsed.extractedCharacters
              .slice(0, 12)
              .map((item: unknown) => String(item).slice(0, 80))
          : [],
        estimatedReadingTime: Math.min(
          15,
          Math.max(1, Number(parsed.estimatedReadingTime) || 3)
        ),
        cautionNote: String(parsed.cautionNote || 'Review and verify all details before publishing.').slice(0, 400),
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unexpected server error';
      console.error('AI summary generation error:', msg);
      const status =
        msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') ? 429 : 502;
      res.status(status).json({
        error:
          status === 429
            ? 'AI rate limit reached. Try again shortly or write the summary manually.'
            : 'Unable to generate summary right now. Manual editing remains available.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ComicX-Manga server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
