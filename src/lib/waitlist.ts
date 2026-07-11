import { readJsonFile, writeJsonFile } from "./persist";
import type { WaitlistEntry } from "./types";

const WAITLIST_FILE = "waitlist.json";

async function readAll(): Promise<WaitlistEntry[]> {
  return readJsonFile<WaitlistEntry[]>(WAITLIST_FILE, () => []);
}

async function writeAll(entries: WaitlistEntry[]): Promise<void> {
  await writeJsonFile(WAITLIST_FILE, entries);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function joinWaitlist(input: {
  email: string;
  company?: string;
  role?: string;
  note?: string;
  source?: string;
}): Promise<{ entry: WaitlistEntry; alreadyJoined: boolean }> {
  const email = input.email.trim().toLowerCase();
  if (!isValidEmail(email)) {
    throw new Error("Valid email is required");
  }

  const entries = await readAll();
  const existing = entries.find((e) => e.email === email);
  if (existing) {
    return { entry: existing, alreadyJoined: true };
  }

  const entry: WaitlistEntry = {
    id: `wl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    email,
    company: input.company?.trim() || undefined,
    role: input.role?.trim() || undefined,
    note: input.note?.trim() || undefined,
    source: input.source?.trim() || "landing",
    createdAt: new Date().toISOString(),
  };

  entries.unshift(entry);
  await writeAll(entries);
  return { entry, alreadyJoined: false };
}

export async function listWaitlist(): Promise<WaitlistEntry[]> {
  return readAll();
}

export async function waitlistCount(): Promise<number> {
  return (await readAll()).length;
}
