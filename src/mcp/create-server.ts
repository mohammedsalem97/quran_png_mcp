import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { renderQuran } from '../engine/renderer.js';
import { getMetadataSummary, searchQuranText } from '../engine/metadata.js';
import { artifactStore } from '../engine/artifact-store.js';
import { RenderOptionsSchema } from '../types.js';

export interface McpServerContext {
  publicBaseUrl?: string;
}

export function createQuranMcpServer(ctx: McpServerContext = {}): McpServer {
  const server = new McpServer({
    name: 'quran-png-mcp',
    version: '1.0.0',
  });

  // 1. render_quran_png: Primary tool for AI Agents to generate exact Uthmani Mushaf PNGs
  server.registerTool(
    'render_quran_png',
    {
      title: 'Render Quranic Ayahs or Page as PNG',
      description:
        'Renders authentic King Fahd Complex (KFGQPC) Madani Mushaf Uthmani calligraphy as a crisp PNG image at exact requested pixel dimensions. Supports transparent or colored backgrounds, Tajweed color-coding (5 schemes), toggling tashkeel/diacritics, ayah medallions, Basmalah, decorated Surah headers, Mushaf page frames (8 styles), and full-page rendering (pages 1-604). Ideal for design agents compositing verified Quranic verses onto artwork.',
      inputSchema: RenderOptionsSchema.shape,
    },
    async (args) => {
      const result = await renderQuran(args);
      const artifact = artifactStore.save(
        result.image,
        result.svg,
        result.metadata.citation,
        result.mimeType,
        result.extension,
        result.metadata.filename,
        result.metadata.svgFilename,
      );
      const imgBase64 = result.image.toString('base64');

      const downloadLinks = ctx.publicBaseUrl
        ? {
            imageUrl: `${ctx.publicBaseUrl}/renders/${artifact.id}.${result.extension}`,
            pngUrl: `${ctx.publicBaseUrl}/renders/${artifact.id}.${result.extension}`,
            svgUrl: `${ctx.publicBaseUrl}/renders/${artifact.id}.svg`,
          }
        : undefined;

      const summary = {
        ...result.metadata,
        ...(downloadLinks ?? {}),
      };

      return {
        content: [
          {
            type: 'image',
            data: imgBase64,
            mimeType: result.mimeType,
          },
          {
            type: 'text',
            text: JSON.stringify(summary, null, 2),
          },
        ],
      };
    },
  );

  // 2. render_quran_svg: Vector SVG output for graphic editors and lossless scaling
  server.registerTool(
    'render_quran_svg',
    {
      title: 'Render Quranic Ayahs or Page as Vector SVG',
      description:
        'Renders authentic Uthmani Mushaf script as a standalone lossless vector SVG string with full support for Tajweed coloring, tashkeel toggling, Basmalah, decorated Surah headers, and Mushaf borders.',
      inputSchema: RenderOptionsSchema.shape,
    },
    async (args) => {
      const result = await renderQuran(args);
      const artifact = artifactStore.save(
        result.image,
        result.svg,
        result.metadata.citation,
        result.mimeType,
        result.extension,
        result.metadata.filename,
        result.metadata.svgFilename,
      );
      const downloadLinks = ctx.publicBaseUrl
        ? {
            svgUrl: `${ctx.publicBaseUrl}/renders/${artifact.id}.svg`,
            imageUrl: `${ctx.publicBaseUrl}/renders/${artifact.id}.${result.extension}`,
            pngUrl: `${ctx.publicBaseUrl}/renders/${artifact.id}.${result.extension}`,
          }
        : undefined;

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({ metadata: { ...result.metadata, ...(downloadLinks ?? {}) }, svg: result.svg }, null, 2),
          },
        ],
      };
    },
  );

  // 3. search_quran: Search Quran text (Arabic Uthmani or loose spelling like الرحمان)
  server.registerTool(
    'search_quran',
    {
      title: 'Search Quran Text & Locate Ayahs',
      description:
        'Searches the KFGQPC Mushaf by Arabic word or phrase (supports diacritic-free and loose spelling such as الرحمان -> الرحمن) and returns surah, ayah, page number, and Uthmani text.',
      inputSchema: {
        query: z.string().min(1).describe('Arabic search query (word or phrase).'),
        surah: z.number().int().min(1).max(114).optional().describe('Optional surah filter (1-114).'),
        page: z.number().int().min(1).max(604).optional().describe('Optional mushaf page filter (1-604).'),
        limit: z.number().int().min(1).max(50).default(15).describe('Maximum number of matching ayahs to return.'),
      },
    },
    async ({ query, surah, page, limit }) => {
      const results = await searchQuranText({ query, surah, page, limit });
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(results, null, 2),
          },
        ],
      };
    },
  );

  // 4. get_quran_metadata: Browse surahs, page ranges, Tajweed schemes, and ornament styles
  server.registerTool(
    'get_quran_metadata',
    {
      title: 'Get Surahs, Pages, Tajweed Schemes & Ornament Styles',
      description:
        'Lists surah metadata (number, Arabic/English/Latin name, ayah count, page range), available Tajweed color schemes, and KFGQPC ornament styles supported by render_quran_png and render_quran_svg.',
      inputSchema: {
        surah: z.number().int().min(1).max(114).optional().describe('Inspect a specific surah (1-114).'),
        searchSurah: z.string().optional().describe('Search surahs by Arabic, English, Latin name, or number.'),
        page: z.number().int().min(1).max(604).optional().describe('Inspect the ayah range on a specific mushaf page (1-604).'),
      },
    },
    async (args) => {
      const summary = await getMetadataSummary(args);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(summary, null, 2),
          },
        ],
      };
    },
  );

  return server;
}
