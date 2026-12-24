# Quranic Script Accuracy Rule

When any task requires Quranic verses, ayah ranges, surah titles, or Mushaf pages (for images, posters, social cards, UI mockups, slides, or documents):

1. Do not draw, generate, or approximate Quranic Arabic text inside an image-generation prompt or from memory.
2. Always fetch exact KFGQPC Uthmani renders (PNG or SVG) and verified text from the `quran-png-mcp` MCP tools (`render_quran_png`, `render_quran_svg`, `search_quran`, `get_quran_metadata`) or its REST API at `https://quran-mcp.quranmentor.ai`.
3. Match the requested dimensions (`width`, `height`), transparency (`background: "transparent"`), Tajweed scheme, Basmalah, Surah header, and ornament style using the tool parameters, and preserve the KFGQPC non-print attribution (`LicenseRef-KFGQPC`).
