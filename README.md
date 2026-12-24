<div align="center">

<img src=".github/banner.svg" alt="Quran PNG MCP" width="840" />

<br />

[![Live Studio](https://img.shields.io/badge/Live_Studio-quran--mcp.quranmentor.ai-0d2922?style=for-the-badge&labelColor=091d18&color=c49a3b)](https://quran-mcp.quranmentor.ai/)
[![MCP Endpoint](https://img.shields.io/badge/MCP-Streamable_HTTP-164035?style=for-the-badge)](https://quran-mcp.quranmentor.ai/mcp)
[![Engine](https://img.shields.io/badge/Powered_by-@quran.ws/engine-1e3a34?style=for-the-badge)](https://github.com/quran-ws/quran-engine)
[![License](https://img.shields.io/badge/Code_License-MIT-25342e?style=for-the-badge)](#-licensing--attribution--الترخيص)

**Authentic King Fahd Complex (KFGQPC) Madani Mushaf Vector Rendering Service & MCP Server**  
**خادم MCP وموقع خدمة لتوليد صور الآيات والصفحات القرآنية بالرسم العثماني الدقيق (`PNG` / `WebP` / `JPEG` / `SVG`)**

[🌐 Live Web Studio](https://quran-mcp.quranmentor.ai/) · [🔌 MCP Endpoint](https://quran-mcp.quranmentor.ai/mcp) · [🩺 Health Check](https://quran-mcp.quranmentor.ai/health) · [⚡ Quick Install](#-one-command-skill--plugin-install)

</div>

---

## Why This Exists / لماذا هذا المشروع؟

AI image and design models (ChatGPT, Gemini, Claude, Midjourney, etc.) frequently hallucinate Arabic diacritics, drop tashkeel, or break Uthmani calligraphy when asked to render Quranic verses directly.

**`quran-png-mcp`** gives any AI agent a dedicated **MCP server**, **REST API**, and **Agent Skill/Plugin** powered by the exact vector mushaf engine [`@quran.ws/engine`](https://github.com/quran-ws/quran-engine) (the same Rust/WASM core behind [`qvp_flutter`](https://pub.dev/packages/qvp_flutter) and [`engine.quran.ws`](https://engine.quran.ws/)).  
Your agent requests the exact verses, dimensions, transparency, Tajweed coloring, Basmalah, Surah header, and ornaments — and gets a pixel-sharp image ready to composite onto any design.

---

## Key Capabilities / مميزات المشروع

| Capability | Details | Options / Examples |
| --- | --- | --- |
| **Verses & Full Mushaf Pages** | Render any ayah range (even across pages) or complete KFGQPC Mushaf pages | `mode: "passage"` (`2:255`, `18:1-10`) · `mode: "page"` (`1`–`604`) |
| **Exact Dimensions & Transparency** | Fit any canvas width & optional height with transparent or custom backgrounds | `width: 120..4096` · `background: "transparent"` or hex (`#faf7f0`) |
| **5 Official Tajweed Schemes** | Letter-accurate Tajweed color-coding via QVP letter layers | `dar-al-maarifa`, `dar-al-maarifa-tahfeez`, `lafz-e-noor`, `tajweed-quran-16-line`, `qurancom` |
| **8 Mushaf Styles & Tiled Frames** | Authentic KFGQPC Surah banners and tiled corner+edge frames for both passages & full pages | `mushaf-hafs-adi`, `madinah-kabir`, `madinah-mumtaza`, `qalon`, `warsh`, `douri`, `shubah`, `sousi` |
| **48 Ayah Medallion Ornaments** | Mix & match 8 scanned Mushaf medallions + 40 calligraphic font medallions | `ayahMarkStyle: "inherit"` \| `"native"` \| `"font-003-regular"` … |
| **Script & Dark-Theme Controls** | Toggle tashkeel, ayah numbers, Basmalah, Surah name, decorated banner, and monochrome line art | `includeTashkeel`, `includeAyahMarks`, `includeBasmalah`, `ornamentLineArt` |
| **High-DPI & Lightweight Formats** | Lossless PNG/SVG or ~4.5× smaller WebP (with alpha) and JPEG | `format: "png"` \| `"webp"` \| `"jpeg"`, `quality: 10..100`, `dpr: 1..3`, `/api/render.svg` |
| **Arabic Search & Metadata** | Diacritic-free & loose spelling search (`الرحمان` → `الرحمن`) + full Surah/page atlas | `search_quran`, `get_quran_metadata` |
| **Bilingual Studio UI** | Real-time interactive playground in English (LTR) & Arabic (RTL) with Dark/Light modes | [quran-mcp.quranmentor.ai](https://quran-mcp.quranmentor.ai/) |

---

## ⚡ One-Command Skill & Plugin Install

Install the `quran-png-mcp` skill/plugin so your AI agents automatically know to fetch verified Uthmani renders from `https://quran-mcp.quranmentor.ai` whenever a task involves Quranic text.

### Universal (`skills` CLI — Claude Code, Cursor, Codex, Antigravity, Gemini CLI, Windsurf)

```bash
npx skills add mohammedsalem97/quran_png_mcp
```

### Full Skill + Plugin Bundle (macOS / Linux)

Installs the skill across `~/.agents/skills`, `~/.claude/skills`, `~/.cursor/skills`, `~/.codex/skills`, and `~/.gemini/config/skills`, plus the complete plugin bundle pre-wired to `https://quran-mcp.quranmentor.ai/mcp`:

```bash
curl -fsSL https://raw.githubusercontent.com/mohammedsalem97/quran_png_mcp/main/scripts/install.sh | bash
```

### Claude Code Marketplace & ChatGPT Actions

- **Claude Code:** `/plugin marketplace add mohammedsalem97/quran_png_mcp`
- **ChatGPT Custom GPT Actions:** Import [`skills/quran-png-mcp/references/openapi.json`](https://raw.githubusercontent.com/mohammedsalem97/quran_png_mcp/main/skills/quran-png-mcp/references/openapi.json)

---

## 🔌 Connecting AI Clients via MCP

Connect directly to the hosted Streamable HTTP MCP endpoint at **`https://quran-mcp.quranmentor.ai/mcp`** with zero local installation:

| Client | Configuration |
| --- | --- |
| **Cursor / Windsurf / Antigravity** | Add `"url": "https://quran-mcp.quranmentor.ai/mcp"` under `mcpServers.quran-png-mcp` |
| **Claude Code (CLI)** | `claude mcp add --transport http quran-png-mcp https://quran-mcp.quranmentor.ai/mcp` |
| **VS Code (`.vscode/mcp.json`)** | `{ "servers": { "quran-png-mcp": { "type": "http", "url": "https://quran-mcp.quranmentor.ai/mcp" } } }` |
| **Claude Desktop (`stdio` bridge)** | `command: "npx"`, `args: ["-y", "mcp-remote", "https://quran-mcp.quranmentor.ai/mcp"]` |

<details>
<summary>Show full JSON snippets for copy-paste</summary>

#### Remote Streamable HTTP (Cursor / Windsurf / Antigravity)
```json
{
  "mcpServers": {
    "quran-png-mcp": {
      "url": "https://quran-mcp.quranmentor.ai/mcp"
    }
  }
}
```

#### Claude Desktop (`mcp-remote`)
```json
{
  "mcpServers": {
    "quran-png-mcp": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://quran-mcp.quranmentor.ai/mcp"]
    }
  }
}
```

</details>

---

## 🛠 Available MCP Tools

| Tool | Purpose |
| --- | --- |
| `render_quran_png` | Render any Surah/Ayah range or Mushaf page (`1–604`) as `PNG` / `WebP` / `JPEG` (returns inline image + metadata + download URL). |
| `render_quran_svg` | Render the exact same layout and ornaments as a standalone lossless vector `SVG` string. |
| `search_quran` | Search Quranic text by word or phrase (supports diacritic-free & loose matching like `الرحمان` → `الرحمن`). |
| `get_quran_metadata` | List all 114 Surahs, page ranges, 5 Tajweed schemes, 8 Mushaf styles, and 48 ayah medallion ornaments. |

---

## 🌐 REST API Examples

| Use Case | Endpoint |
| --- | --- |
| **Ayat al-Kursi transparent PNG + Tajweed** | `GET https://quran-mcp.quranmentor.ai/api/render.png?reference=2:255&width=1080&tajweed=dar-al-maarifa&background=transparent` |
| **Surah Al-Ikhlas ornate frame + Surah header + Basmalah** | `GET https://quran-mcp.quranmentor.ai/api/render.png?reference=112:1-4&width=900&surahHeader=true&basmalah=true&pageFrame=true&ornamentStyle=mushaf-qalon&background=%23faf7f0` |
| **Lightweight Full Mushaf Page 1 (WebP @82 quality)** | `GET https://quran-mcp.quranmentor.ai/api/render.webp?mode=page&pageNumber=1&width=1000&quality=82&tajweed=dar-al-maarifa&pageFrame=true` |
| **Lossless Vector SVG** | `GET https://quran-mcp.quranmentor.ai/api/render.svg?reference=1:1-7&width=900&surahHeader=true&pageFrame=true` |
| **JSON Render + Base64 + Download URLs** | `POST https://quran-mcp.quranmentor.ai/api/render` |

---

## 🐳 Self-Hosting & Local Development / التشغيل المحلي

```bash
git clone https://github.com/mohammedsalem97/quran_png_mcp.git
cd quran_png_mcp
npm install
npm run build
npm test
npm start
```

Open `http://localhost:3000/` for the Web Studio, or `http://localhost:3000/mcp` for the local MCP endpoint.

### Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | HTTP server port |
| `HOST` | `0.0.0.0` | HTTP bind host |
| `QURAN_PNG_PUBLIC_URL` | auto from request | Public base URL for generated `/renders/:id.*` links (e.g. `https://quran-mcp.quranmentor.ai`) |
| `QURAN_PNG_CACHE_DIR` | OS temp dir | Persistent disk cache directory for downloaded `.qvp`, `.qvl`, `.qva`, `.qvo`, and `.qtd` files |

---

## 📜 Licensing & Attribution / الترخيص

- **Server, Web Studio & Wrapper Code**: MIT License.
- **QVP Engine (`@quran.ws/engine`)**: MIT License ([`quran-ws/quran-engine`](https://github.com/quran-ws/quran-engine)).
- **Mushaf Page Vectors & Ornaments**: King Fahd Glorious Qur’an Printing Complex (KFGQPC, `LicenseRef-KFGQPC`), which permits digital reuse and republication for non-print purposes.
