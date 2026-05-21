import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";

export function getUploadDir(candidateId: string) {
  return path.join(process.cwd(), "public", "uploads", candidateId);
}

export async function saveLocalFile(
  candidateId: string,
  filename: string,
  buffer: Buffer
): Promise<string> {
  const dir = getUploadDir(candidateId);
  await mkdir(dir, { recursive: true });
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  const uniqueName = `${Date.now()}-${safeName}`;
  const fullPath = path.join(dir, uniqueName);
  await writeFile(fullPath, buffer);
  return `/uploads/${candidateId}/${uniqueName}`;
}

export async function deleteLocalFile(filepath: string) {
  const fullPath = path.join(process.cwd(), "public", filepath.replace(/^\//, ""));
  try {
    await unlink(fullPath);
  } catch {
    // file may already be gone
  }
}
