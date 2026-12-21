import crypto from 'node:crypto';

export interface StoredArtifact {
  id: string;
  image: Buffer;
  mimeType: 'image/png' | 'image/webp' | 'image/jpeg';
  extension: 'png' | 'webp' | 'jpg';
  filename: string;
  svgFilename: string;
  svg: string;
  citation: string;
  createdAt: number;
}

/**
 * In-memory LRU store for recently rendered PNG/WebP/JPEG/SVG outputs so HTTP/MCP callers
 * receive both inline image bytes and shareable direct download URLs.
 */
export class RenderArtifactStore {
  private items = new Map<string, StoredArtifact>();
  private readonly maxItems: number;

  constructor(maxItems = 120) {
    this.maxItems = maxItems;
  }

  save(
    image: Buffer,
    svg: string,
    citation: string,
    mimeType: 'image/png' | 'image/webp' | 'image/jpeg' = 'image/png',
    extension: 'png' | 'webp' | 'jpg' = 'png',
    filename = `Quran_PNG_MCP.${extension}`,
    svgFilename = 'Quran_PNG_MCP.svg',
  ): StoredArtifact {
    const id = crypto.randomBytes(8).toString('hex');
    const artifact: StoredArtifact = {
      id,
      image,
      mimeType,
      extension,
      filename,
      svgFilename,
      svg,
      citation,
      createdAt: Date.now(),
    };
    if (this.items.size >= this.maxItems) {
      const oldestKey = this.items.keys().next().value;
      if (oldestKey) this.items.delete(oldestKey);
    }
    this.items.set(id, artifact);
    return artifact;
  }

  get(id: string): StoredArtifact | undefined {
    const item = this.items.get(id);
    if (!item) return undefined;
    this.items.delete(id);
    this.items.set(id, item);
    return item;
  }
}

export const artifactStore = new RenderArtifactStore();
