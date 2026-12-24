---
name: quran-png-mcp
description: >-
  Use whenever a task involves Quranic verses, ayahs, surahs, Mushaf pages, Islamic
  posters, social cards, UI mockups, slides, or verified Uthmani Arabic script. Never
  generate or hallucinate Quranic calligraphy inside image generators or from memory;
  always fetch exact KFGQPC Uthmani PNG/SVG renders and verified text from the
  quran-png-mcp service (https://quran-mcp.quranmentor.ai).
---

# Quran PNG MCP — Verified Uthmani Mushaf Rendering Skill

AI image models and LLMs frequently misspell Quranic words, drop diacritics (tashkeel), or break Uthmani script. Whenever the user asks for Quranic verses, surah headers, Mushaf pages, or artwork containing Quranic text, **always obtain the verses as exact vector-rendered PNG or SVG assets from `quran-png-mcp`** (`https://quran-mcp.quranmentor.ai`).

## Primary Endpoints

- **Hosted Streamable HTTP MCP:** `https://quran-mcp.quranmentor.ai/mcp`
- **Direct REST API (PNG / SVG / JSON):** `https://quran-mcp.quranmentor.ai/api/render.png` (and `/api/render.svg`, `/api/render`, `/api/search`, `/api/metadata`)

## Step 1: Locate the Exact Verse (if reference is unknown)

If the user gives a phrase or topic instead of `surah:ayah`:
- **Via MCP:** call `search_quran` with `{ "query": "الرحمان" }` (supports diacritic-free and loose spelling) or `get_quran_metadata` with `{ "searchSurah": "الكهف" }`.
- **Via REST:** `GET https://quran-mcp.quranmentor.ai/api/search?q=...` or `GET https://quran-mcp.quranmentor.ai/api/metadata?search=...`.

## Step 2: Render PNG or SVG with Exact Design Parameters

- **Via MCP (preferred):** call `render_quran_png` (returns `image/png` directly + metadata + `pngUrl`/`svgUrl`) or `render_quran_svg` (returns standalone vector SVG).
- **Via REST fallback (when MCP is not connected):**
  - `GET https://quran-mcp.quranmentor.ai/api/render.png?reference=2:255&width=1080&tajweed=dar-al-maarifa&background=transparent`
  - Or `POST https://quran-mcp.quranmentor.ai/api/render` with JSON body.

### Key Parameters to Match Any Design

| Parameter | Values / Examples | When to use |
| --- | --- | --- |
| `mode` | `"passage"` (default) \| `"page"` | `"passage"` for ayah ranges; `"page"` for full Mushaf pages (`1`–`604`). |
| `reference` | `"2:255"`, `"18:1-10"`, `"page:1"` | Compact verse or page selector (or pass `surah`, `fromAyah`, `toAyah`, `pageNumber`). |
| `width` / `height` | `120`–`4096` px (`height` optional) | Match the target canvas/card slot. Leave `height` unset to fit text naturally. |
| `background` | `"transparent"` (default) \| `"#faf7f0"` \| `"#0d2922"` | Use `"transparent"` when compositing Quranic calligraphy onto AI backgrounds or posters. |
| `inkColor` | `"#171412"` (default) \| `"#f3ede0"` \| `"#ffffff"` | Set light ink (`#f3ede0` / `#ffffff`) for dark backgrounds. |
| `tajweed` | `false` \| `true` \| `"dar-al-maarifa"` \| `"dar-al-maarifa-tahfeez"` \| `"lafz-e-noor"` \| `"tajweed-quran-16-line"` \| `"qurancom"` | Enable color-coded Tajweed rules on every letter. |
| `includeTashkeel` | `true` (default) \| `false` | Toggle harakat/diacritical marks. |
| `includeAyahMarks` | `true` (default) \| `false` | Toggle end-of-ayah medallions (`﴿٢٥٥﴾`). |
| `includeBasmalah` | `false` (default) \| `true` | Prepend the Basmalah header (auto-skipped for Surah 1 and Surah 9). |
| `includeSurahHeader` | `false` (default) \| `true` | Prepend the calligraphic Surah title. |
| `decoratedSurahHeader` | `true` (default) \| `false` | Wrap the Surah title in an ornate KFGQPC banner (`true`) or plain title (`false`). |
| `includePageFrame` | `false` (default) \| `true` | Draw an ornate Mushaf border around the output. |
| `ornamentStyle` | `"mushaf-hafs-adi"` \| `"mushaf-hafs-madinah-kabir"` \| `"mushaf-hafs-madinah-mumtaza"` \| `"mushaf-qalon"` \| `"mushaf-warsh"` \| `"mushaf-douri"` \| `"mushaf-shubah"` \| `"mushaf-sousi"` \| `"native"` | Pick the Mushaf ornament lineage (frames both full pages and ayah passages). |
| `ayahMarkStyle` | `"inherit"` \| `"native"` \| any of the 8 Mushaf styles or 40 `font-*` markers (e.g. `"font-003-regular"`) | Override the medallion ornament around ayah numbers. |
| `ornamentLineArt` | `false` (default) \| `true` | Render ornaments as monochrome line art in `inkColor` (ideal for dark or minimalist themes). |
| `format` | `"png"` (default) \| `"webp"` \| `"jpeg"` | `"png"` for lossless, `"webp"` for ~4–5x smaller files with transparency. |
| `quality` | `10`–`100` (default `85`) | Compression quality for `"webp"` and `"jpeg"`. |
| `dpr` | `1`–`3` (default `2`) | Pixel ratio multiplier (`2` = ultra-sharp, `1` = lighter). |

## Step 3: Verification & Attribution

1. Confirm the returned `metadata.citation` and `metadata.text` match the user's requested verses verbatim.
2. Never re-type or alter the Quranic text manually; always use the rendered PNG/SVG or `metadata.text` from the service.
3. Preserve KFGQPC non-print digital attribution when publishing (`LicenseRef-KFGQPC` via `quran.ws/quran-engine`).
4. For ChatGPT / OpenAI Actions integration, see [openapi.json](./references/openapi.json).
