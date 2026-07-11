import { promises as fs } from "fs";
import path from "path";
import { get, put } from "@vercel/blob";

/**
 * Hybrid persistence:
 * - BLOB_READ_WRITE_TOKEN set → Vercel Blob (durable on prod)
 * - Local/dev without blob → ./data JSON files
 * - Vercel without blob → in-process memory (ephemeral fallback)
 */

type MemoryBucket = Record<string, string>;

declare global {
  // eslint-disable-next-line no-var
  var __agentGateMemory: MemoryBucket | undefined;
}

function memory(): MemoryBucket {
  if (!globalThis.__agentGateMemory) {
    globalThis.__agentGateMemory = {};
  }
  return globalThis.__agentGateMemory;
}

function hasBlob(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export function isEphemeralRuntime(): boolean {
  if (hasBlob()) return false;
  return process.env.VERCEL === "1" || process.env.AGENT_GATE_EPHEMERAL === "1";
}

export function storageMode(): "blob" | "file" | "memory" {
  if (hasBlob()) return "blob";
  if (isEphemeralRuntime()) return "memory";
  return "file";
}

const DATA_DIR = path.join(process.cwd(), "data");
const BLOB_PREFIX = "agent-gate/";

async function streamToText(
  stream: ReadableStream<Uint8Array>,
): Promise<string> {
  return new Response(stream).text();
}

async function readBlobJson<T>(filename: string): Promise<T | null> {
  const pathname = `${BLOB_PREFIX}${filename}`;
  const result = await get(pathname, {
    access: "private",
    useCache: false,
  });
  if (!result || result.statusCode !== 200 || !result.stream) {
    return null;
  }
  const text = await streamToText(result.stream);
  return JSON.parse(text) as T;
}

async function writeBlobJson<T>(filename: string, value: T): Promise<void> {
  const pathname = `${BLOB_PREFIX}${filename}`;
  await put(pathname, JSON.stringify(value, null, 2), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

export async function readJsonFile<T>(
  filename: string,
  fallback: () => T,
): Promise<T> {
  const mode = storageMode();

  if (mode === "blob") {
    try {
      const existing = await readBlobJson<T>(filename);
      if (existing !== null) return existing;
    } catch {
      /* seed below */
    }
    const value = fallback();
    await writeBlobJson(filename, value);
    return value;
  }

  if (mode === "memory") {
    const raw = memory()[filename];
    if (raw) {
      try {
        return JSON.parse(raw) as T;
      } catch {
        /* fall through */
      }
    }
    const value = fallback();
    memory()[filename] = JSON.stringify(value);
    return value;
  }

  // file
  const filePath = path.join(DATA_DIR, filename);
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    const value = fallback();
    await writeJsonFile(filename, value);
    return value;
  }
}

export async function writeJsonFile<T>(
  filename: string,
  value: T,
): Promise<void> {
  const serialized = JSON.stringify(value, null, 2);
  memory()[filename] = serialized;

  const mode = storageMode();

  if (mode === "blob") {
    await writeBlobJson(filename, value);
    return;
  }

  if (mode === "memory") {
    return;
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(path.join(DATA_DIR, filename), serialized);
}
