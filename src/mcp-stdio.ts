#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createQuranMcpServer } from './mcp/create-server.js';

async function main() {
  const publicBaseUrl = process.env.QURAN_PNG_PUBLIC_URL?.replace(/\/+$/, '');
  const server = createQuranMcpServer({ publicBaseUrl });
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('quran-png-mcp stdio server running');
}

main().catch((err) => {
  console.error('Fatal error in quran-png-mcp stdio server:', err);
  process.exit(1);
});
