import { put } from "@vercel/blob";
import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

/**
 * Resume storage.
 *  - Production (Vercel): Vercel Blob object storage (needs BLOB_READ_WRITE_TOKEN).
 *  - Local dev without a token: ./uploads/resumes on disk.
 * Only the returned reference string is stored in the database.
 */
const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

export async function saveResume(buffer: Buffer, extension: string, contentType: string) {
  const name = `${randomUUID()}${extension}`;

  if (useBlob) {
    const blob = await put(`resumes/${name}`, buffer, {
      access: "public", // URL is unguessable and never shown to users; downloads go through an authorised API route
      addRandomSuffix: true,
      contentType,
    });
    return { filename: name, ref: blob.url };
  }

  if (process.env.VERCEL) {
    throw new Error("BLOB_READ_WRITE_TOKEN is not configured.");
  }

  const dir = path.join(process.cwd(), "uploads", "resumes");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), buffer, { flag: "wx" });
  return { filename: name, ref: `local:${name}` };
}

export function isValidResumeRef(ref: unknown): ref is string {
  if (typeof ref !== "string") return false;
  if (/^local:[0-9a-f-]{36}\.(pdf|doc|docx)$/i.test(ref)) return true;
  return /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/resumes\/[\w.-]+$/i.test(ref);
}

export async function readResume(ref: string): Promise<Buffer | null> {
  if (ref.startsWith("local:")) {
    const dir = path.resolve(process.cwd(), "uploads", "resumes");
    const file = path.resolve(dir, path.basename(ref.slice(6)));
    if (!file.startsWith(dir + path.sep)) return null;
    try {
      return await fs.readFile(file);
    } catch {
      return null;
    }
  }
  const res = await fetch(ref);
  if (!res.ok) return null;
  return Buffer.from(await res.arrayBuffer());
}
