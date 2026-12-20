# Quran PNG MCP (`quran-png-mcp`)

<div align="center">

**Authentic King Fahd Complex (KFGQPC) Madani Mushaf Vector Rendering Service & MCP Server**  
**خادم MCP وموقع خدمة لتوليد صور الآيات والصفحات القرآنية بالرسم العثماني الدقيق (PNG / SVG)**

- **Live Web Studio:** https://quran-mcp.midade.ai/
- **Hosted MCP Endpoint (Streamable HTTP):** `https://quran-mcp.midade.ai/mcp`
- **Health Check:** https://quran-mcp.midade.ai/health

</div>

---

## Why This Exists / لماذا هذا المشروع؟

AI image and design models (ChatGPT, Gemini, Claude, Midjourney, etc.) frequently hallucinate Arabic diacritics, omit tashkeel, or break Uthmani script when asked to draw Quranic verses directly.

**`quran-png-mcp`** solves this by giving any AI Agent an **MCP tool** and **Agent Skill/Plugin** backed by the exact vector mushaf engine [`@quran.ws/engine`](https://github.com/quran-ws/quran-engine) (the same Rust/WASM core used by [`qvp_flutter`](https://pub.dev/packages/qvp_flutter) and [`engine.quran.ws`](https://engine.quran.ws/)).  
The AI Agent requests the exact verses, dimensions (`width × height`), transparency, Tajweed coloring, Basmalah, Surah header, and ornaments — and receives a pixel-sharp **PNG** (or **SVG**) ready to composite onto any design.

---

## One-Command Skill & Plugin Installation / تسطيب السكيل والبلجن بأمر واحد

This repository includes ready-to-install **Agent Skills** (`skills/quran-png-mcp/`) and a complete **Plugin Bundle** (`plugins/quran-png-mcp/` with Skill + Accuracy Rule + Hosted MCP config) so your AI agents automatically know to fetch verified Quranic PNG/SVG renders from `https://quran-mcp.midade.ai` whenever a task involves Quranic verses.

### Option A — Universal One-Liner (`skills` CLI — Claude Code, Cursor, Codex, Antigravity, Gemini CLI, Windsurf)

```bash
npx skills add mohammedsalem97/quran_png_mcp
```

### Option B — Full Skill + Plugin Bundle Installer (macOS / Linux)

Installs the skill across `~/.agents/skills`, `~/.claude/skills`, `~/.cursor/skills`, `~/.codex/skills`, and `~/.gemini/config/skills`, plus the complete Antigravity/Gemini plugin bundle (with `mcp_config.json` pre-wired to `https://quran-mcp.midade.ai/mcp`):

```bash
curl -fsSL https://raw.githubusercontent.com/mohammedsalem97/quran_png_mcp/main/scripts/install.sh | bash
```

### Option C — ChatGPT / OpenAI Custom GPT Action

Import the OpenAPI 3.1 schema directly from [`skills/quran-png-mcp/references/openapi.json`](https://raw.githubusercontent.com/mohammedsalem97/quran_png_mcp/main/skills/quran-png-mcp/references/openapi.json) inside your Custom GPT **Actions** configuration (`https://quran-mcp.midade.ai`).

### Option D — Claude Code Plugin Marketplace

```text
/plugin marketplace add mohammedsalem97/quran_png_mcp
```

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
  - Hosted **Streamable HTTP MCP** (`https://quran-mcp.midade.ai/mcp`) — zero local setup required.
  - Local `stdio` MCP (`quran-png-mcp`) for offline or local agent workflows.
  - Interactive Web Studio UI (`https://quran-mcp.midade.ai/`) and direct `GET`/`POST` endpoints (`/api/render.png`, `/api/render.svg`).

---

## Connecting to AI Clients via MCP (Hosted Service — Recommended)

You can connect directly to the hosted MCP server at **`https://quran-mcp.midade.ai/mcp`** without installing anything locally.

### 1. Cursor / Windsurf / Antigravity / Remote HTTP MCP Clients

```json
{
  "mcpServers": {
    "quran-png-mcp": {
      "url": "https://quran-mcp.midade.ai/mcp"
    }
  }
}
```

### 2. VS Code (`.vscode/mcp.json`)

```json
{
  "servers": {
    "quran-png-mcp": {
      "type": "http",
      "url": "https://quran-mcp.midade.ai/mcp"
    }
  }
}
```

### 3. Claude Code (CLI)

```bash
claude mcp add --transport http quran-png-mcp https://quran-mcp.midade.ai/mcp
```

### 4. Claude Desktop (or any `stdio`-only MCP client via `mcp-remote`)

```json
{
  "mcpServers": {
    "quran-png-mcp": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://quran-mcp.midade.ai/mcp"]
    }
  }
}
```

---

## Self-Hosting & Local `stdio` Setup / التشغيل المحلي

```bash
git clone https://github.com/mohammedsalem97/quran_png_mcp.git
cd quran_png_mcp
npm install
npm run build
npm start
```

Open `http://localhost:3000` in your browser for the local Studio, or point any MCP client to `http://localhost:3000/mcp`.

To run locally over `stdio` instead of HTTP:

```json
{
  "mcpServers": {
    "quran-png-mcp": {
      "command": "node",
      "args": ["/absolute/path/to/quran_png_mcp/dist/mcp-stdio.js"]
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
  GET https://quran-mcp.midade.ai/api/render.png?reference=2:255&width=1080&tajweed=dar-al-maarifa&background=transparent
  ```
- **Surah Al-Ikhlas with Surah header, Basmalah, and frame:**
  ```
  GET https://quran-mcp.midade.ai/api/render.png?reference=112:1-4&width=900&surahHeader=true&basmalah=true&pageFrame=true&background=%23faf7f0
  ```
- **Full Mushaf Page 1 without Tajweed:**
  ```
  GET https://quran-mcp.midade.ai/api/render.png?mode=page&pageNumber=1&width=1000&tajweed=none&pageFrame=true
  ```

---

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | HTTP server port |
| `HOST` | `0.0.0.0` | HTTP bind host |
| `QURAN_PNG_PUBLIC_URL` | auto from request | Public base URL for generated `/renders/:id.png` links (e.g. `https://quran-mcp.midade.ai`) |
| `QURAN_PNG_CACHE_DIR` | OS temp dir | Disk cache directory for downloaded `.qvp`, `.qvl`, `.qva`, `.qvo`, and `.qtd` files |

---

## Licensing & Attribution / الترخيص

- **Server & Wrapper Code**: MIT License.
- **QVP Engine (`@quran.ws/engine`)**: MIT License (`quran-ws/quran-engine`).
- **Mushaf Page Vectors & Ornaments**: King Fahd Glorious Qur’an Printing Complex (KFGQPC, `LicenseRef-KFGQPC`), which permits digital reuse and republication for non-print purposes.
