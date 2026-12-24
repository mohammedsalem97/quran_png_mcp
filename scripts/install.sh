#!/usr/bin/env bash
set -euo pipefail

REPO_RAW="https://raw.githubusercontent.com/mohammedsalem97/quran_png_mcp/main"
SKILL_NAME="quran-png-mcp"

echo "Installing $SKILL_NAME skill & plugin files..."

download_skill() {
  local dest="$1"
  mkdir -p "$dest/references"
  curl -fsSL "$REPO_RAW/skills/$SKILL_NAME/SKILL.md" -o "$dest/SKILL.md"
  curl -fsSL "$REPO_RAW/skills/$SKILL_NAME/references/openapi.json" -o "$dest/references/openapi.json"
}

# 1. Universal Agent Skills directories (~/.agents/skills, Claude Code, Cursor, Codex, Gemini)
for root in \
  "$HOME/.agents/skills" \
  "$HOME/.claude/skills" \
  "$HOME/.cursor/skills" \
  "$HOME/.codex/skills" \
  "$HOME/.gemini/config/skills"
do
  download_skill "$root/$SKILL_NAME"
  echo "  ✔ Installed skill to $root/$SKILL_NAME"
done

# 2. Full Antigravity / Gemini plugin bundle (Skill + Rule + Hosted MCP Config)
PLUGIN_DIR="$HOME/.gemini/config/plugins/$SKILL_NAME"
mkdir -p "$PLUGIN_DIR/skills/$SKILL_NAME/references" "$PLUGIN_DIR/rules" "$PLUGIN_DIR/assets"
curl -fsSL "$REPO_RAW/plugins/$SKILL_NAME/plugin.json" -o "$PLUGIN_DIR/plugin.json"
curl -fsSL "$REPO_RAW/plugins/$SKILL_NAME/mcp_config.json" -o "$PLUGIN_DIR/mcp_config.json"
curl -fsSL "$REPO_RAW/plugins/$SKILL_NAME/assets/logo.svg" -o "$PLUGIN_DIR/assets/logo.svg"
curl -fsSL "$REPO_RAW/plugins/$SKILL_NAME/rules/AGENTS.md" -o "$PLUGIN_DIR/rules/AGENTS.md"
curl -fsSL "$REPO_RAW/plugins/$SKILL_NAME/skills/$SKILL_NAME/SKILL.md" -o "$PLUGIN_DIR/skills/$SKILL_NAME/SKILL.md"
curl -fsSL "$REPO_RAW/skills/$SKILL_NAME/references/openapi.json" -o "$PLUGIN_DIR/skills/$SKILL_NAME/references/openapi.json"
echo "  ✔ Installed plugin bundle to $PLUGIN_DIR"

echo ""
echo "Done! Your AI agents now know to fetch verified Quranic PNG/SVG renders from:"
echo "  https://quran-mcp.quranmentor.ai/mcp"
