# Quran PNG MCP (`quran-png-mcp`)

<div align="center">

**Authentic King Fahd Complex (KFGQPC) Madani Mushaf Vector Rendering Service & MCP Server**  
**خادم MCP وموقع خدمة لتوليد صور الآيات والصفحات القرآنية بالرسم العثماني الدقيق (PNG / SVG)**

</div>

---

## Why This Exists / لماذا هذا المشروع؟

AI image and design models (ChatGPT, Gemini, Claude, Midjourney, etc.) frequently hallucinate Arabic diacritics, omit tashkeel, or break Uthmani script when asked to draw Quranic verses directly.

**`quran-png-mcp`** solves this by giving any AI Agent an **MCP tool** backed by the exact vector mushaf engine [`@quran.ws/engine`](https://github.com/quran-ws/quran-engine) (the same Rust/WASM core used by [`qvp_flutter`](https://pub.dev/packages/qvp_flutter) and [`engine.quran.ws`](https://engine.quran.ws/)).  
The AI Agent requests the exact verses, dimensions (`width × height`), transparency, Tajweed coloring, Basmalah, Surah header, and ornaments — and receives a pixel-sharp **PNG** (or **SVG**) ready to composite onto any design.

---

## Features / الإمكانيات المتوفرة

- **Exact Dimensions & Transparency**: Render to any `width` (and optional `height`), with `transparent` PNG background or custom hex colors (`inkColor`, `background`).
- **Tajweed Color-Coding (5 Official Schemes)**:
  - `dar-al-maarifa` (دار المعرفة — دمشق)
  - `dar-al-maarifa-tahfeez` (دار المعرفة — التجويد والتحفيظ)
  - `lafz-e-noor` (لفظ نور ١٣ سطراً)
  - `tajweed-quran-16-line` (مصحف التجويد ١٦ سطراً)
  - `qurancom` (ألوان Quran.com)
- **Tashkeel & Ayah Medallions**: Toggle `includeTashkeel` (حركات/تشكيل) and `includeAyahMarks` (علامات وأرقام الآيات) independently.
- **Surah Header & Basmalah**: Optionally prepend `includeBasmalah` and `includeSurahHeader` (with or without `decoratedSurahHeader`).
- **Ornate Mushaf Styles (`ornamentStyle`)**: Supports `native` plus 8 KFGQPC Mushaf styles (`mushaf-hafs-adi`, `mushaf-hafs-madinah-kabir`, `mushaf-hafs-madinah-mumtaza`, `mushaf-qalon`, `mushaf-warsh`, `mushaf-douri`, `mushaf-shubah`, `mushaf-sousi`) and monochrome `ornamentLineArt` for dark themes.
- **Passage Mode & Full Mushaf Page Mode**: Render any ayah range (`2:255`, `18:1-10`, even across page boundaries) or full pages (`1–604`).
- **Dual MCP Transport + Web Studio + REST API**:
  - Local `stdio` MCP (`quran-png-mcp`) for Claude Desktop, Cursor, Windsurf, and Antigravity.
  - Remote **Streamable HTTP MCP** (`/mcp`) hosted directly alongside the web studio.
  - Interactive Web Studio UI (`/`) and direct `GET`/`POST` endpoints (`/api/render.png`, `/api/render.svg`).

---

## Quick Start / التشغيل السريع

```bash
npm install
npm run build
npm start
```

Open `http://localhost:3000` in your browser for the interactive Studio, or point any MCP client to `http://localhost:3000/mcp`.

---

## Connecting to AI Clients (MCP)

### 1. Local `stdio` (Claude Desktop / Cursor / Windsurf)

```json
{
  "mcpServers": {
    "quran-png-mcp": {
      "command": "node",
      "args": ["/absolute/path/to/quran_png_mcp_website/dist/mcp-stdio.js"]
    }
  }
}
```

Or once published to npm:

```json
{
  "mcpServers": {
    "quran-png-mcp": {
      "command": "npx",
      "args": ["-y", "quran-png-mcp"]
    }
  }
}
```

### 2. Remote Streamable HTTP (`/mcp`)

```json
{
  "mcpServers": {
    "quran-png-mcp": {
      "url": "https://your-domain.example/mcp"
    }
  }
}
```

---

## Available MCP Tools

| Tool | Purpose |
| --- | --- |
| `render_quran_png` | Render any Surah/Ayah range or Mushaf page (1–604) as PNG (`image/png` + metadata + download URL). |
| `render_quran_svg` | Render the same options as a standalone lossless vector SVG string. |
| `search_quran` | Search Quranic text (supports diacritic-free & loose matching like `الرحمان` → `الرحمن`). |
| `get_quran_metadata` | Inspect Surahs (1–114), page ranges, Tajweed schemes, and ornament styles. |

---

## REST API Examples

- **Ayat al-Kursi transparent PNG with Tajweed (`1080px` wide):**
  ```
  GET /api/render.png?reference=2:255&width=1080&tajweed=dar-al-maarifa&background=transparent
  ```
- **Surah Al-Ikhlas with Surah header, Basmalah, and frame:**
  ```
  GET /api/render.png?reference=112:1-4&width=900&surahHeader=true&basmalah=true&pageFrame=true&background=%23faf7f0
  ```
- **Full Mushaf Page 1 without Tajweed:**
  ```
  GET /api/render.png?mode=page&pageNumber=1&width=1000&tajweed=none&pageFrame=true
  ```

---

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | HTTP server port |
| `HOST` | `0.0.0.0` | HTTP bind host |
| `QURAN_PNG_PUBLIC_URL` | auto from request | Public base URL for generated `/renders/:id.png` links |
| `QURAN_PNG_CACHE_DIR` | OS temp dir | Disk cache directory for downloaded `.qvp`, `.qvl`, `.qva`, `.qvo`, and `.qtd` files |

---

## Licensing & Attribution / الترخيص

- **Server & Wrapper Code**: MIT License.
- **QVP Engine (`@quran.ws/engine`)**: MIT License (`quran-ws/quran-engine`).
- **Mushaf Page Vectors & Ornaments**: King Fahd Glorious Qur’an Printing Complex (KFGQPC, `LicenseRef-KFGQPC`), which permits digital reuse and republication for non-print purposes.
