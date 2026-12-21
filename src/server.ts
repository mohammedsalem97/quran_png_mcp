import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express, { type Request, type Response } from 'express';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { isInitializeRequest } from '@modelcontextprotocol/sdk/types.js';
import { ZodError } from 'zod';
import { artifactStore } from './engine/artifact-store.js';
import { getMetadataSummary, searchQuranText } from './engine/metadata.js';
import { qvpData } from './engine/qvp-loader.js';
import { renderQuran } from './engine/renderer.js';
import { createQuranMcpServer } from './mcp/create-server.js';
import type { RenderOptions } from './types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '..', 'public');

function getPublicBaseUrl(req: Request): string {
  const configured = process.env.QURAN_PNG_PUBLIC_URL?.replace(/\/+$/, '');
  if (configured) return configured;
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  const host = req.get('x-forwarded-host') || req.get('host') || 'localhost:3000';
  return `${proto}://${host}`;
}

function parseQueryRenderOptions(q: Record<string, unknown>): Partial<RenderOptions> {
  const num = (k: string) => (q[k] !== undefined && q[k] !== '' ? Number(q[k]) : undefined);
  const bool = (k: string) => {
    if (q[k] === undefined || q[k] === '') return undefined;
    if (q[k] === 'true' || q[k] === '1') return true;
    if (q[k] === 'false' || q[k] === '0') return false;
    return undefined;
  };
  const str = (k: string) => (typeof q[k] === 'string' && q[k] !== '' ? (q[k] as string) : undefined);

  let tajweed: RenderOptions['tajweed'] | undefined = undefined;
  if (q.tajweed === 'true' || q.tajweed === '1') tajweed = true;
  else if (q.tajweed === 'false' || q.tajweed === '0') tajweed = false;
  else if (typeof q.tajweed === 'string' && q.tajweed !== '') {
    tajweed = q.tajweed as RenderOptions['tajweed'];
  }

  return {
    mode: str('mode') as RenderOptions['mode'] | undefined,
    reference: str('reference') ?? str('ref'),
    surah: num('surah'),
    fromAyah: num('fromAyah') ?? num('from'),
    toAyah: num('toAyah') ?? num('to'),
    pageNumber: num('pageNumber') ?? num('page'),
    width: num('width') ?? num('w'),
    height: num('height') ?? num('h'),
    padding: num('padding'),
    scale: num('scale'),
    lineSpacing: num('lineSpacing'),
    align: str('align') as RenderOptions['align'] | undefined,
    tajweed,
    includeTashkeel: bool('includeTashkeel') ?? bool('tashkeel'),
    includeAyahMarks: bool('includeAyahMarks') ?? bool('ayahMarks'),
    includeBasmalah: bool('includeBasmalah') ?? bool('basmalah'),
    includeSurahHeader: bool('includeSurahHeader') ?? bool('surahHeader'),
    decoratedSurahHeader: bool('decoratedSurahHeader'),
    includePageFrame: bool('includePageFrame') ?? bool('pageFrame'),
    ornamentStyle: str('ornamentStyle') as RenderOptions['ornamentStyle'] | undefined,
    ayahMarkStyle: str('ayahMarkStyle'),
    ornamentLineArt: bool('ornamentLineArt'),
    background: str('background') ?? str('bg'),
    inkColor: str('inkColor') ?? str('ink'),
    highlightColor: str('highlightColor'),
    highlightTargets: str('highlight')?.split(',').map((s) => s.trim()).filter(Boolean),
    maskTargets: str('mask')?.split(',').map((s) => s.trim()).filter(Boolean),
    maxRows: num('maxRows'),
    dpr: num('dpr'),
    format: str('format') as RenderOptions['format'] | undefined,
    quality: num('quality'),
  };
}

function sendError(res: Response, err: unknown) {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Invalid parameters',
      details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
    return;
  }
  const message = err instanceof Error ? err.message : 'Internal server error';
  const status = /invalid|out of range|must be/i.test(message) ? 400 : 500;
  res.status(status).json({ error: message });
}

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(
    cors({
      origin: '*',
      exposedHeaders: ['Mcp-Session-Id'],
    }),
  );
  app.use(express.json({ limit: '2mb' }));

  // Health & status
  app.get('/health', async (_req, res) => {
    const cache = await qvpData.getCacheStats();
    res.json({
      ok: true,
      service: 'quran-png-mcp',
      version: '1.0.0',
      ...cache,
    });
  });

  // Metadata API
  app.get('/api/metadata', async (req, res) => {
    try {
      const surah = req.query.surah ? Number(req.query.surah) : undefined;
      const page = req.query.page ? Number(req.query.page) : undefined;
      const searchSurah = typeof req.query.search === 'string' ? req.query.search : undefined;
      const data = await getMetadataSummary({ surah, page, searchSurah });
      res.json(data);
    } catch (err) {
      sendError(res, err);
    }
  });

  // Search API
  app.get('/api/search', async (req, res) => {
    try {
      const query = String(req.query.q ?? '');
      const surah = req.query.surah ? Number(req.query.surah) : undefined;
      const page = req.query.page ? Number(req.query.page) : undefined;
      const limit = req.query.limit ? Number(req.query.limit) : 15;
      const data = await searchQuranText({ query, surah, page, limit });
      res.json(data);
    } catch (err) {
      sendError(res, err);
    }
  });

  // Render JSON API (used by Web Studio Playground)
  app.post('/api/render', async (req, res) => {
    try {
      const result = await renderQuran(req.body ?? {});
      const artifact = artifactStore.save(
        result.image,
        result.svg,
        result.metadata.citation,
        result.mimeType,
        result.extension,
        result.metadata.filename,
        result.metadata.svgFilename,
      );
      const base = getPublicBaseUrl(req);
      const imageUrl = `${base}/renders/${artifact.id}.${result.extension}`;
      const base64 = result.image.toString('base64');
      res.json({
        metadata: result.metadata,
        mimeType: result.mimeType,
        extension: result.extension,
        imageUrl,
        pngUrl: imageUrl,
        svgUrl: `${base}/renders/${artifact.id}.svg`,
        imageBase64: base64,
        pngBase64: base64,
        svg: result.svg,
      });
    } catch (err) {
      sendError(res, err);
    }
  });

  const contentDisposition = (req: Request, filename: string) => {
    const asAttachment = req.query.download === '1' || req.query.download === 'true';
    return `${asAttachment ? 'attachment' : 'inline'}; filename="${filename}"`;
  };

  // Direct raster render endpoints (PNG / WebP / JPEG via GET or POST)
  const makeRasterHandler = (forcedFormat?: 'png' | 'webp' | 'jpeg') => async (
    req: Request,
    res: Response,
  ) => {
    try {
      const rawOpts =
        req.method === 'GET'
          ? parseQueryRenderOptions(req.query as Record<string, unknown>)
          : { ...(req.body ?? {}) };
      if (forcedFormat && !rawOpts.format) {
        rawOpts.format = forcedFormat;
      }
      const result = await renderQuran(rawOpts);
      res.setHeader('Content-Type', result.mimeType);
      res.setHeader('Content-Disposition', contentDisposition(req, result.metadata.filename));
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(result.image);
    } catch (err) {
      sendError(res, err);
    }
  };
  const handlePng = makeRasterHandler('png');
  const handleWebp = makeRasterHandler('webp');
  const handleJpg = makeRasterHandler('jpeg');
  app.get('/api/render.png', handlePng);
  app.post('/api/render.png', handlePng);
  app.get('/api/render.webp', handleWebp);
  app.post('/api/render.webp', handleWebp);
  app.get('/api/render.jpg', handleJpg);
  app.post('/api/render.jpg', handleJpg);

  // Direct SVG render endpoint (GET or POST)
  const handleSvg = async (req: Request, res: Response) => {
    try {
      const opts =
        req.method === 'GET'
          ? parseQueryRenderOptions(req.query as Record<string, unknown>)
          : (req.body ?? {});
      const result = await renderQuran(opts);
      res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
      res.setHeader('Content-Disposition', contentDisposition(req, result.metadata.svgFilename));
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(result.svg);
    } catch (err) {
      sendError(res, err);
    }
  };
  app.get('/api/render.svg', handleSvg);
  app.post('/api/render.svg', handleSvg);

  // Cached render artifacts
  app.get('/renders/:id.svg', (req, res) => {
    const item = artifactStore.get(req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Render artifact expired or not found.' });
      return;
    }
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Content-Disposition', contentDisposition(req, item.svgFilename));
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(item.svg);
  });

  app.get(/^\/renders\/([a-f0-9]+)\.(png|webp|jpg)$/, (req, res) => {
    const id = req.params[0];
    const item = artifactStore.get(id);
    if (!item) {
      res.status(404).json({ error: 'Render artifact expired or not found.' });
      return;
    }
    res.setHeader('Content-Type', item.mimeType);
    res.setHeader('Content-Disposition', contentDisposition(req, item.filename));
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(item.image);
  });

  // Streamable HTTP MCP Endpoint (/mcp) — supports stateful sessions + stateless direct calls
  const sessions = new Map<
    string,
    { transport: StreamableHTTPServerTransport; close: () => Promise<void> }
  >();

  app.post('/mcp', async (req, res) => {
    const sessionId = req.headers['mcp-session-id'] as string | undefined;
    try {
      if (sessionId && sessions.has(sessionId)) {
        const entry = sessions.get(sessionId)!;
        await entry.transport.handleRequest(req, res, req.body);
        return;
      }

      if (!sessionId && isInitializeRequest(req.body)) {
        const mcpServer = createQuranMcpServer({ publicBaseUrl: getPublicBaseUrl(req) });
        const transport = new StreamableHTTPServerTransport({
          sessionIdGenerator: () => crypto.randomUUID(),
          onsessioninitialized: (sid) => {
            sessions.set(sid, {
              transport,
              close: async () => {
                sessions.delete(sid);
                await mcpServer.close();
              },
            });
          },
        });
        transport.onclose = () => {
          if (transport.sessionId) {
            sessions.delete(transport.sessionId);
          }
          void mcpServer.close();
        };
        await mcpServer.connect(transport);
        await transport.handleRequest(req, res, req.body);
        return;
      }

      // Stateless fallback when a client sends a non-initialize POST without mcp-session-id
      if (!sessionId) {
        const mcpServer = createQuranMcpServer({ publicBaseUrl: getPublicBaseUrl(req) });
        const statelessTransport = new StreamableHTTPServerTransport({
          sessionIdGenerator: undefined,
        });
        res.on('close', () => {
          void statelessTransport.close();
          void mcpServer.close();
        });
        await mcpServer.connect(statelessTransport);
        await statelessTransport.handleRequest(req, res, req.body);
        return;
      }

      res.status(404).json({
        jsonrpc: '2.0',
        error: { code: -32001, message: 'Session not found' },
        id: null,
      });
    } catch (err) {
      console.error('MCP POST error:', err);
      if (!res.headersSent) {
        res.status(500).json({
          jsonrpc: '2.0',
          error: { code: -32603, message: 'Internal MCP server error' },
          id: null,
        });
      }
    }
  });

  app.get('/mcp', async (req, res) => {
    const sessionId = req.headers['mcp-session-id'] as string | undefined;
    if (!sessionId || !sessions.has(sessionId)) {
      res.status(400).json({ error: 'Missing or invalid mcp-session-id header for SSE stream.' });
      return;
    }
    await sessions.get(sessionId)!.transport.handleRequest(req, res);
  });

  app.delete('/mcp', async (req, res) => {
    const sessionId = req.headers['mcp-session-id'] as string | undefined;
    if (!sessionId || !sessions.has(sessionId)) {
      res.status(404).json({ error: 'Session not found.' });
      return;
    }
    const entry = sessions.get(sessionId)!;
    await entry.transport.handleRequest(req, res);
    await entry.close();
  });

  // Static Website UI
  app.use(express.static(publicDir));

  return app;
}

// Start server when run directly
const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const port = Number(process.env.PORT ?? 3000);
  const host = process.env.HOST ?? '0.0.0.0';
  const app = createApp();
  app.listen(port, host, () => {
    console.log(`Quran PNG MCP Service listening on http://${host}:${port}`);
    console.log(`  - Web Studio:      http://localhost:${port}/`);
    console.log(`  - Streamable MCP:  http://localhost:${port}/mcp`);
    console.log(`  - Direct PNG API:  http://localhost:${port}/api/render.png?reference=2:255`);
  });
}
