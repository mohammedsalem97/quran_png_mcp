import assert from 'node:assert/strict';
import test from 'node:test';
import http from 'node:http';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { renderQuran } from '../engine/renderer.js';
import { searchQuranText, getMetadataSummary } from '../engine/metadata.js';
import { createApp } from '../server.js';

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

test('renders Ayat al-Kursi (2:255) as transparent PNG with Tajweed and exact dimensions', async () => {
  const res = await renderQuran({
    reference: '2:255',
    width: 900,
    height: 600,
    tajweed: 'dar-al-maarifa',
    background: 'transparent',
    dpr: 2,
  });

  assert.equal(res.png.subarray(0, 8).equals(PNG_MAGIC), true);
  assert.equal(res.metadata.citation, '2:255');
  assert.equal(res.metadata.width, 900);
  assert.equal(res.metadata.height, 600);
  assert.equal(res.metadata.pixelWidth, 1800);
  assert.equal(res.metadata.pixelHeight, 1200);
  assert.equal(res.metadata.transparent, true);
  assert.equal(res.metadata.tajweedScheme, 'dar-al-maarifa');
  assert.equal(res.metadata.filename, 'Quran_PNG_MCP_Surah_002_Baqarah_Ayah_255_Hafs.png');
  assert.equal(res.metadata.svgFilename, 'Quran_PNG_MCP_Surah_002_Baqarah_Ayah_255_Hafs.svg');
  assert.ok(res.svg.includes('<svg'));
  assert.ok(res.svg.includes('<path'));
});

test('renders Surah Ikhlas (112:1-4) with decorated Surah Header, Basmalah, custom font ayahMarkStyle, and Page Frame', async () => {
  const res = await renderQuran({
    surah: 112,
    fromAyah: 1,
    toAyah: 4,
    width: 800,
    includeSurahHeader: true,
    decoratedSurahHeader: true,
    includeBasmalah: true,
    includePageFrame: true,
    ornamentStyle: 'mushaf-hafs-adi',
    ayahMarkStyle: 'font-003-regular',
    tajweed: false,
    includeTashkeel: false,
    background: '#faf7f0',
  });

  assert.equal(res.png.subarray(0, 8).equals(PNG_MAGIC), true);
  assert.equal(res.metadata.citation, '112:1-4');
  assert.equal(res.metadata.transparent, false);
  assert.equal(res.metadata.ornamentStyle, 'mushaf-hafs-adi');
  assert.equal(res.metadata.filename, 'Quran_PNG_MCP_Surah_112_Ikhlas_Ayahs_1-4_Hafs.png');
  assert.ok(res.svg.includes('fill="#faf7f0"'));
});

test('getMetadataSummary returns 114 surahs, 8 mushaf styles, and 48 ayahMarkOrnaments', async () => {
  const meta = await getMetadataSummary();
  assert.equal(meta.totalSurahs, 114);
  assert.equal(meta.totalPages, 604);
  assert.equal(meta.surahs.length, 114);
  assert.equal(meta.ornamentStyles.length, 8);
  assert.equal(meta.ayahMarkOrnaments.length, 48);
});

test('renders full Mushaf page 1 in PNG and lighter WebP formats', async () => {
  const resPng = await renderQuran({
    mode: 'page',
    pageNumber: 1,
    width: 700,
    tajweed: 'dar-al-maarifa',
    includeSurahHeader: true,
    decoratedSurahHeader: true,
    includePageFrame: true,
    ornamentStyle: 'mushaf-hafs-adi',
    background: '#ffffff',
  });

  assert.equal(resPng.png.subarray(0, 8).equals(PNG_MAGIC), true);
  assert.equal(resPng.metadata.mode, 'page');
  assert.deepEqual(resPng.metadata.pageNumbers, [1]);
  assert.equal(resPng.metadata.width, 700);
  assert.equal(resPng.metadata.format, 'png');

  const resWebp = await renderQuran({
    mode: 'page',
    pageNumber: 1,
    width: 700,
    tajweed: 'dar-al-maarifa',
    includeSurahHeader: true,
    decoratedSurahHeader: true,
    includePageFrame: true,
    ornamentStyle: 'mushaf-hafs-adi',
    background: '#ffffff',
    format: 'webp',
    quality: 80,
  });

  assert.equal(resWebp.mimeType, 'image/webp');
  assert.equal(resWebp.extension, 'webp');
  assert.equal(resWebp.image.subarray(0, 4).toString('ascii'), 'RIFF');
  assert.ok(resWebp.image.length < resPng.image.length * 0.5, 'WebP should be much lighter than PNG');
});

test('searchQuranText supports loose spelling (الرحمان -> الرحمن)', async () => {
  const result = await searchQuranText({ query: 'الرحمان', surah: 1, limit: 5 });
  assert.ok(result.totalMatches >= 1);
  assert.equal(result.matches[0].surah, 1);
});

// metadata test merged above

test('Express HTTP server + Streamable HTTP MCP endpoint work end-to-end', async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    const addr = server.address();
    assert.ok(addr && typeof addr === 'object');
    const baseUrl = `http://127.0.0.1:${addr.port}`;

    // 1. Check /health and direct /api/render.png
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = (await healthRes.json()) as { ok: boolean };
    assert.equal(healthJson.ok, true);

    const pngRes = await fetch(`${baseUrl}/api/render.png?reference=112:1-4&width=480&tajweed=none`);
    assert.equal(pngRes.status, 200);
    assert.equal(pngRes.headers.get('content-type'), 'image/png');
    assert.equal(
      pngRes.headers.get('content-disposition'),
      'inline; filename="Quran_PNG_MCP_Surah_112_Ikhlas_Ayahs_1-4_Hafs.png"',
    );
    const pngBuf = Buffer.from(await pngRes.arrayBuffer());
    assert.equal(pngBuf.subarray(0, 8).equals(PNG_MAGIC), true);

    // 2. Connect real MCP Client via StreamableHTTPClientTransport
    const client = new Client({ name: 'test-client', version: '1.0.0' });
    const transport = new StreamableHTTPClientTransport(new URL(`${baseUrl}/mcp`));
    await client.connect(transport);

    const tools = await client.listTools();
    const toolNames = tools.tools.map((t) => t.name).sort();
    assert.deepEqual(toolNames, [
      'get_quran_metadata',
      'render_quran_png',
      'render_quran_svg',
      'search_quran',
    ]);

    const callResult = await client.callTool({
      name: 'render_quran_png',
      arguments: {
        reference: '2:255',
        width: 500,
        tajweed: true,
        background: 'transparent',
      },
    });
    const content = callResult.content as Array<{ type: string; data?: string; mimeType?: string; text?: string }>;
    const imgPart = content.find((c) => c.type === 'image');
    const txtPart = content.find((c) => c.type === 'text');
    assert.ok(imgPart && imgPart.mimeType === 'image/png' && imgPart.data);
    assert.equal(Buffer.from(imgPart.data, 'base64').subarray(0, 8).equals(PNG_MAGIC), true);
    assert.ok(txtPart && txtPart.text);
    const parsedMeta = JSON.parse(txtPart.text) as { pngUrl?: string; citation: string };
    assert.equal(parsedMeta.citation, '2:255');
    assert.ok(parsedMeta.pngUrl?.startsWith(`${baseUrl}/renders/`));

    await transport.close();
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
  }
});
